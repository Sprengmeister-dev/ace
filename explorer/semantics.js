'use strict';
// SimpleMRS as emitted by ACE. Keep spans in Unicode code points and compare
// variable IDs only inside a reading. The unmodified string stays in Raw data.
function readMeaning(mrs,sentence){
 const chars=Array.from(sentence),props=new Map(),rels=[],scope=new Map();
 const fields=mrs.replace(/"(?:\\.|[^"\\])*"|\b([a-z]\d+) \[ [a-z] ([^\]]+)\]/g,(s,id,body)=>{
  if(!id)return s;
  props.set(id,body.trim());return id;
 });
 const [header,body='']=fields.split('RELS:');
 const [list,hcons='']=body.split('HCONS:');
 for(const match of hcons.matchAll(/(h\d+) qeq (h\d+)/g))scope.set(match[1],match[2]);
 for(const [,predicate,start,end,raw] of list.matchAll(/\[\s*("(?:\\.|[^"\\])*"|[^"\s<]+)(?:<(-?\d+):(-?\d+)>)?\s+((?:"(?:\\.|[^"\\])*"|[^"\]])*)\]/g)){
  const args=Array.from(raw.matchAll(/([\w-]+):\s*("(?:\\.|[^"\\])*"|\S+)/g),m=>[m[1],m[2]]);
  const a=Number(start??-1),b=Number(end??-1),name=predicate.replace(/^"|"$/g,'').trim();
  const role=Object.fromEntries(args.map(([k,v])=>[k.toUpperCase(),v]));
  let [,lemma,pos,frame='']=name.match(/^_?(.+?)_(n|v|a|p|q|coord|x)(?:_(.+))?_rel$/)||[];
  const guessed=name.match(/^_(.+)\/(NN|NE|ADJA|ADJD|ADV|VVFIN|VVPP|VVINF|VVIZU)_u_unknown_rel$/);
  if(guessed){
   lemma=guessed[1];
   pos=guessed[2].startsWith('V')?'v':guessed[2].startsWith('N')?'n':'a';
  }
  const word=a>=0&&b>a&&b<=chars.length?chars.slice(a,b).join(''):'';
  rels.push({name,a,b,word,lemma,pos,frame,estimated:guessed?.[2],args,...role});
 }
 return {header:header.slice(1),index:header.match(/INDEX:\s*(\w+)/)?.[1],props,rels,scope,hcons,chars};
}

// A zero article in both numbers on the very same lexical derivation
// licenses the mass reading. Keep an explicit plural and every unpaired
// analysis. Require the drink role even if its verb has no surface span.
function drinkPluralAlternatives(rows,sentence){
 const alternatives=new Map(),singular=new Map(),plural=[];
 if(rows.length<2||!rows.some(r=>r.mrs.includes('trinken_v_')&&r.mrs.includes('NUM: pl')))return alternatives;
 // A numeral can also be misread as a time. Protect the counted
 // noun at this position across both readings.
 const counted=new Set();
 for(const {mrs} of rows){
  if(!mrs.includes('card_rel'))continue;
  const {rels}=readMeaning(mrs,sentence);
  const quantities=new Set(rels.filter(r=>r.name==='card_rel').map(r=>r.ARG1));
  for(const n of rels)if(n.pos==='n'&&quantities.has(n.ARG0))counted.add(n.a);
 }
 rows.forEach(({tree,mrs},i)=>{
  if(!mrs.includes('trinken_v_'))return;
  const {rels,props}=readMeaning(mrs,sentence);
  const objects=new Set(rels.filter(r=>r.pos==='v'&&r.lemma?.split('+').at(-1)==='trinken'&&/^x\d+$/.test(r.ARG2)).map(v=>v.ARG2));
  // A coordinated object has its own plural index. Only its members
  // can alternate in number. Never rewrite the conjunction itself.
  for(const x of objects){
   const c=rels.find(r=>r.ARG0===x&&r['L-INDEX']&&r['R-INDEX']);
   if(c){objects.add(c['L-INDEX']);objects.add(c['R-INDEX'])}
  }
  if(!objects.size)return;
  const ids=new Set();
  function derive(n){
   let rule=n.rule;
   if((rule==='empty-det-pl'||rule==='empty-det-sg')&&n.end-n.start===1){
    let leaf=n;
    while(leaf.children.length===1)leaf=leaf.children[0];
    const noun=rels.find(r=>r.pos==='n'&&objects.has(r.ARG0)&&leaf.span==='<'+r.a+':'+r.b+'>');
    if(noun&&!counted.has(noun.a)&&props.get(noun.ARG0)?.includes('NUM: '+rule.slice(-2))&&
       !rels.some(r=>r.ARG1===noun.ARG0&&(r.pos==='a'||r.name==='card_rel'))){
     ids.add(noun.ARG0);rule='empty-det-mass';
    }
   }
   return [rule,n.start,n.end,n.children.map(derive)];
  }
  const shape=derive(tree);
  if(!ids.size)return;
  let changed=false;
  const normalized=mrs.replace(/"(?:\\.|[^"\\])*"|(x\d+) \[ x [^\]]*\]/g,(part,x)=>{
   if(!ids.has(x)||!part.includes('NUM: pl'))return part;
   changed=true;return part.replace('NUM: pl','NUM: sg');
  });
  // Deliberately exact. If the ACE numbering, anchors, other features
  // or rule paths differ, the evidence is insufficient for filtering.
  const key=JSON.stringify([shape,normalized]);
  if(changed)plural.push([i,key]);
  else if(!singular.has(key))singular.set(key,i);
 });
 for(const [i,key] of plural)if(singular.has(key))alternatives.set(i,singular.get(key));
 return alternatives;
}

// GG ties the selected particle to its verb by event identity. Joined
// forms can have the same predicates but no separate surface anchor.
function selectedParticle(rels,v){
 if(!v.lemma?.includes('+')||!v.ARG0||v.a<0)return;
 return rels.find(r=>r.pos==='x'&&r.frame==='sel'&&r.ARG1===v.ARG0&&
   r.lemma===v.lemma.slice(0,v.lemma.lastIndexOf('+'))&&r.a>=v.b&&r.b>r.a);
}

// A parallel clause has two distinct events. Require both handles and
// both indices, even when the events have the same predicate.
function parallelEvents(rels,c){
 if(!c?.['L-INDEX']||!c['R-INDEX']||c['L-INDEX']===c['R-INDEX'])return;
 const members=[],joins=[],seen=new Set();
 const side=(r,k)=>rels.find(v=>v.ARG0===r[k+'-INDEX']&&v.LBL===r[k+'-HNDL']&&(v.pos==='v'||v['L-INDEX']));
 let cur=c;
 while(cur?.['L-INDEX']&&!seen.has(cur)){
  seen.add(cur);
  const v=side(cur,'L');
  if(v?.pos!=='v')return;
  members.push(v);joins.push(cur);cur=side(cur,'R');
 }
 if(cur?.pos!=='v')return;
 members.push(cur);
 const [left,right]=members;
 if(!left.word||new Set(members.map(v=>v.ARG0)).size!==members.length)return;
 const copy=members.slice(1).every(v=>!v.word&&v.name===left.name);
 const common=!!left.ARG2&&members.every(v=>v.word&&v.ARG2===left.ARG2);
 if(!copy&&!common&&members.length>2)return;
 // A conjunction introduced by a comma has no character span.
 const sharedTail=copy&&rels.some(r=>r.ARG0===right.ARG1&&r.a>=0&&r.a<left.a)&&
  rels.some(r=>r.ARG0===left.ARG1&&r.a>=0&&r.a<left.a);
 return {left,right,members,joins,copy,common,conjunction:c,sharedTail};
}

// Use parallelism only for presentation. Keep ACE ranks and all
// alternatives intact, including an ordinary PP or NP attachment.
function parallelOrder(rows,sentence,order){
 if(rows.length<2)return;
 const shared=new Set();
 rows.forEach(({mrs,udf},i)=>{
  if(/ coord-(particle|verbal)-edge /.test(udf)&&sharedEdges(readMeaning(mrs,sentence).rels).length)
   shared.add(i+1);
 });
 if(!shared.size||shared.size===rows.length)return;
 const ranks=order||rows.map((_,i)=>i+1);
 return [...ranks.filter(k=>shared.has(k)),...ranks.filter(k=>!shared.has(k))];
}

// In a shared right edge the nouns have the same predicate but distinct
// referents. Verify both adjective attachments and both particle indices.
function sharedEdges(rels){
 const edges=[];
 for(const c of rels.filter(r=>r['L-INDEX'])){
  const group=parallelEvents(rels,c);
  if(group?.members.length!==2)continue;
  let {left,right}=group;
  const embedded=/^h/.test(left.ARG2)&&/^h/.test(right.ARG2);
  if(embedded){
   const complement=v=>rels.find(r=>r.pos==='v'&&r.LBL===v.ARG2);
   left=complement(left);right=complement(right);
  }
  if(!left||!right?.word||left.ARG2===right.ARG2||embedded&&(left.word||left.name!==right.name))continue;
  const noun=rels.find(r=>r.pos==='n'&&r.word&&r.ARG0===right.ARG2);
  const copy=noun&&rels.find(r=>!r.word&&r.name===noun.name&&r.ARG0===left.ARG2);
  if(!copy||!rels.some(r=>r.name==='abstr_nom_rel'&&r.ARG0===copy.ARG0&&r.LBL===copy.LBL))continue;
  const modifier=n=>rels.find(r=>r.word&&r.pos==='a'&&r.ARG1===n.ARG0&&r.LBL===n.LBL);
  const adj=modifier(copy);
  const particle=v=>rels.find(r=>r.pos==='x'&&r.frame==='sel'&&r.ARG1===v.ARG0&&r.LBL===v.LBL);
  const a=particle(left),b=particle(right);
  if(adj&&modifier(noun)&&a&&!a.word&&a.name===b?.name)
   edges.push({left,right,embedded,noun,copy,adj,part:b,group});
 }
 return edges;
}

// Use original derivation nodes, not rendered columns or token positions.
// A single ACE leaf can span several words, or include punctuation.
function treeDependencies(tree,{rels}){
 const leaves=[],links=[],byNode=new Map(),byRelation=new Map();
 function collect(node){
  const parts=node.word?[node]:node.children.flatMap(collect);
  byNode.set(node,parts);
  if(node.word){
   leaves.push(node);
   const span=node.span?.match(/^<(\d+):(\d+)>$/);
   if(span)for(const r of rels){
    if(r.a>=+span[1]&&r.b<=+span[2]&&r.b>r.a)byRelation.set(r,node);
   }
  }
  return parts;
 }
 collect(tree);
 const clean=n=>n.word.replace(/^[„«“(]+|[.,!?:;…)“»”]+$/gu,'');
 function add(kind,left,right,label,evidence){
  if(!left||!right||leaves.indexOf(right)<=leaves.indexOf(left))return;
  if(links.some(l=>l.left===left&&l.right===right&&l.kind===kind))return;
  links.push({kind,left,right,label,evidence,pair:clean(left)+' … '+clean(right)});
 }
 for(const v of rels.filter(r=>r.pos==='v')){
  const part=selectedParticle(rels,v),head=byRelation.get(v),tail=byRelation.get(part);
  if(!head||tail?.label!=='PART')continue;
  // Drop GG's sense tags (e.g. sehen-look, sehen-understand) for display.
  const lemma=v.lemma.split('-')[0].replaceAll('+','');
  add('particle',head,tail,lemma,v.name+' · '+part.name+' · '+v.ARG0);
 }
 const binder=/^(?:wh-.*h|filler-h|imp-filler-h|int-clause|rel-clause-proj)$/;
 const bracket=/^(?:aux-s|v1-s)$/;
 // Stay in this clause. An extraposed clause may have its own final verb.
 function clusters(n){
  if(bracket.test(n.rule)||binder.test(n.rule)||/^(?:CP|RC|S)$/.test(n.label))return [];
  if(/^eps-vcomp-\d+$/.test(n.rule))return [n];
  return n.children.flatMap(clusters);
 }
 // Follow only the intermediate signs for this coordination. A nested
 // clause in one of the NPs must never supply a verb or a gap.
 function sharedSubject(front,body){
  const first=byNode.get(front),second=byNode.get(body);
  const c=rels.find(r=>r['L-INDEX']&&byRelation.get(r)===second[0]);
  if(!c)return;
  const verb=k=>rels.find(r=>r.pos==='v'&&r.ARG0===c[k+'-INDEX']);
  const left=verb('L'),right=verb('R');
  if(!left?.ARG1||left.ARG1!==right?.ARG1||!second.includes(byRelation.get(right)))return;
  const mentions=rels.filter(r=>r.ARG0===left.ARG1&&first.includes(byRelation.get(r)));
  const subj=mentions.find(r=>r.pos!=='q')||mentions[0];
  add('subjectGap',byRelation.get(subj),byRelation.get(right),'Gemeinsames Subjekt',
    left.name+' · '+right.name+' · ARG1 = '+left.ARG1);
 }
 function seriesLinks(front,body,steps,rows){
  const scope=byNode.get(body);
  const ev=rels.filter(r=>r['L-INDEX']).map(c=>parallelEvents(rels,c)).find(p=>
   p?.members.length===rows.length+1&&scope.includes(byRelation.get(p.left))&&
   rows.every((row,i)=>row.join?byNode.get(row.join).includes(byRelation.get(p.joins[i])):
    p.joins[i].name==='implicit_coord_rel'));
  if(!ev)return;
  const {left,members,joins}=ev;
  const main=byRelation.get(left),finite=scope[0];
  const parts=steps.has('parts-aux');
  if(!ev.copy&&!parts)return;
  const joint=steps.has('sharing-final')||steps.has('cluster-share');
  const tail=steps.has('right-node-sharing');
  const end=steps.has('gapping-final')||steps.has('cluster-gap');
  const perfect=steps.has('gapping-perfect');
  if(joint)add('sharedVerb',byNode.get(front).at(-1),main,'Gemeinsames Verb',left.name);
  if(tail)add('sharedVerb',finite,main,'Gemeinsames Verb',left.name);
  if(parts||perfect)add('bracket',finite,main,'Verbklammer',body.rule+' · '+left.name);
  for(const [i,row] of rows.entries()){
   const proof=left.ARG0+' · '+joins[i].name+' · '+members[i+1].ARG0;
   const subject=byNode.get(row.subject).at(-1);
   if(joint){
    add('sharedVerb',subject,main,'Gemeinsames Verb',proof);
   }else if(end){
    const last=byNode.get(row.objects.at(-1)).at(-1);
    links.push({kind:steps.has('cluster-gap')?'perfectGap':'verbGap',left:main,right:last,finalGap:true,
     label:steps.has('cluster-gap')?'Verbgruppe mitgedacht':'Verb mitgedacht',
     pair:clean(main)+' … '+clean(last)+' ∅',evidence:proof+' · '+left.name});
   }else if(row.aux){
    add('sharedVerb',byNode.get(row.aux)[0],main,'Gemeinsames Verb',proof);
   }else{
    const before=byNode.get(row.objects[0])[0];
    if(leaves.indexOf(before)!==leaves.indexOf(subject)+1)continue;
    const kind=tail||parts?'auxGap':perfect?'perfectGap':'verbGap';
    const label={auxGap:'Hilfsverb mitgedacht',perfectGap:'Verbgruppe mitgedacht',verbGap:'Verb mitgedacht'}[kind];
    const source=tail||parts?finite:main;
    links.push({kind,left:source,right:subject,before,label,evidence:proof+' · '+left.name,
     pair:clean(source)+' … '+clean(subject)+' ∅ '+clean(before)});
   }
  }
 }
 function parallelLinks(front,body){
  const {steps,rows}=coordinationRows(body);
  if(steps.has('series-object')){
   const scope=byNode.get(body);
   const links=rels.filter(r=>r['L-INDEX']).map(r=>parallelEvents(rels,r)).filter(p=>
    p?.common&&p.members.every(v=>scope.includes(byRelation.get(v))));
   const p=links.sort((a,b)=>b.members.length-a.members.length)[0];
   if(!p)return;
   const obj=rels.find(r=>r.ARG0===p.left.ARG2&&r.pos!=='q'&&scope.includes(byRelation.get(r)));
   for(const v of p.members)add('sharedObject',byRelation.get(v),byRelation.get(obj),'Gemeinsames Objekt',v.name+' · ARG2 = '+p.left.ARG2);
   return;
  }
  if(rows.length&&!steps.has('shared-three-final'))return seriesLinks(front,body,steps,rows);
  const parts=new Map(Array.from(steps,([name,n])=>[name,n.children]));
  if(rows[0]?.join)parts.set('remnant-und',[rows[0].join,rows[0].subject]);
  const open=parts.get('remnant-und')||parts.get('remnant-oder')||parts.get('remnant-aber')||
   parts.get('object-oder')||parts.get('object-und')||parts.get('split-marker');
  if(!open)return;
  const [join,subject]=open;
  const anchor=parts.has('split-marker')?front.children[0]:join;
  const c=rels.find(r=>r['L-INDEX']&&byNode.get(anchor).includes(byRelation.get(r)));
  const ev=parallelEvents(rels,c);
  if(!ev)return;
  const {left,right,common}=ev;
  const main=byRelation.get(left),finite=byNode.get(body.children[0])?.[0];
  const proof=left.ARG0+' · '+c.name+' · '+right.ARG0;
  if(parts.has('split-vp-right')&&left.ARG1&&left.ARG1===right.ARG1){
   add('split',main,byRelation.get(right),'Getrennte Satzglieder',proof+' · ARG1 = '+left.ARG1);
   return;
  }
  if(common&&parts.has('sharing-object')){
   const object=byNode.get(parts.get('sharing-object')[1]);
   const head=rels.find(r=>r.ARG0===left.ARG2&&r.pos!=='q'&&object.includes(byRelation.get(r)));
   const target=byRelation.get(head)||object.at(-1);
   for(const v of [left,right])add('sharedObject',byRelation.get(v),target,'Gemeinsames Objekt',proof+' · ARG2 = '+left.ARG2);
   return;
  }
  if(!ev.copy||!main||!finite)return;
  if(parts.has('split-subject')||parts.has('split-pair')||parts.has('split-object')){
   const key=parts.has('split-object')?'ARG2':'ARG1';
   const noun=id=>rels.find(r=>r.ARG0===id&&r.pos!=='q'&&byRelation.has(r));
   add('split',byRelation.get(noun(left[key])),byRelation.get(noun(right[key])),
    'Getrennte Satzglieder',proof+' · '+key);
   return;
  }
  if(parts.has('gapping-three-final')){
   const end=byNode.get(parts.get('theme-first')?.[1])?.at(-1);
   if(!end)return;
   links.push({kind:'verbGap',left:main,right:end,finalGap:true,label:'Verb mitgedacht',
    pair:clean(main)+' … '+clean(end)+' ∅',evidence:proof+' · '+left.name});
   return;
  }
  if(parts.has('shared-three-final')){
   const first=parts.get('before-subject')?.[0]||front;
   add('sharedVerb',byNode.get(first).at(-1),main,'Gemeinsames Verb',proof+' · '+left.name);
   add('sharedVerb',byNode.get(subject).at(-1),main,'Gemeinsames Verb',proof+' · '+right.name);
   return;
  }
 }
 function scan(n){
  const [front,body]=n.children;
  if(n.rule==='wh-followup'){
   const join=rels.find(r=>r['L-INDEX']&&byNode.get(body).includes(byRelation.get(r)));
   const event=join&&rels.find(r=>r.ARG0===join['L-INDEX']&&r.pos==='v');
   const modifier=event&&rels.find(r=>r.ARG0===join['R-INDEX']&&r.ARG1===event.ARG0);
   if(modifier)add('verbGap',byRelation.get(event),byNode.get(body).at(-1),
    'Verb mitgedacht',event.name+' · ARG0 = '+modifier.name+' · ARG1 = '+event.ARG0);
  }
  if(['coord-ellipsis','coord-parts','coord-shared-object','coord-final-gap','coord-fronted-gap','coord-correlative','coord-shared-theme','coord-split-vp'].includes(n.rule))parallelLinks(front,body);
  if(n.rule==='coord-particle-edge'||n.rule==='coord-verbal-edge'){
   const scope=byNode.get(n);
   for(const e of sharedEdges(rels)){
    if(!scope.includes(byRelation.get(e.noun))||!scope.includes(byRelation.get(e.adj)))continue;
    add('sharedObject',byRelation.get(e.adj),byRelation.get(e.noun),'Gemeinsames Nomen',e.noun.name+' · '+e.copy.ARG0+' / '+e.noun.ARG0);
    if(e.embedded){
     for(const v of [e.left,e.right]){
      const actor=rels.find(r=>r.ARG0===v.ARG1&&r.pos!=='q'&&scope.includes(byRelation.get(r)));
      add('sharedVerb',byRelation.get(actor),byRelation.get(e.right),'Gemeinsames Verb',v.name+' · '+v.ARG0);
     }
    }else add('particle',byRelation.get(e.left),byRelation.get(e.part),'Gemeinsame Verbpartikel',e.left.name+' · '+e.part.name);
   }
  }
  if(n.rule==='sgf-coord'||n.rule==='sgf-mixed')sharedSubject(front,body);
  if(n.children.length===2&&bracket.test(n.rule)){
   const [finite,...rest]=byNode.get(front),vc=clusters(body);
   if(!rest.length&&['V','EPS'].includes(finite?.label)&&vc.length===1){
    const end=byNode.get(vc[0]).at(-1);
    if(['V','EPS'].includes(end?.label)&&leaves.indexOf(end)>leaves.indexOf(finite)+1)
     add('bracket',finite,end,'Verbklammer',n.rule+' · '+vc[0].rule);
   }
  }
  // The derivation licenses fronting. The MRS identifies the governing
  // predicate, even across a clause boundary. Skip ambiguous attachments.
  if(n.children.length===2&&binder.test(n.rule)){
   const filler=byNode.get(front),domain=byNode.get(body);
   const roles=rels.filter(r=>filler.includes(byRelation.get(r))&&r.ARG0&&
     (r.pos==='n'||r.pos==='p'||r.name==='wh_q_rel'||r.name==='named_rel'));
   const matches=[];
   for(const v of rels.filter(r=>r.pos==='v'&&domain.includes(byRelation.get(r)))){
    for(const role of roles){
     const slot=Object.keys(v).find(k=>/^ARG[1-9]$/.test(k)&&v[k]===role.ARG0);
     if(!slot)continue;
     const head=byRelation.get(v);
     if(domain.indexOf(head)<1)continue;
     // Ordinary initial subjects are already adjacent to the finite verb.
     if(n.rule==='filler-h'&&/^NP-nom/.test(front.label))continue;
     matches.push({v,slot,role,head});
    }
   }
   if(matches.length===1){
    const {v,slot,role,head}=matches[0];
    add('fronting',byRelation.get(role),head,'Voranstellung',n.rule+' · '+v.name+' · '+slot+' = '+role.ARG0);
   }
  }
  n.children.forEach(scan);
 }
 scan(tree);
 return links;
}

const meaningCache=new WeakMap();
function meaningOf(row){
 if(!meaningCache.has(row)){
  const m=readMeaning(row.mrs,result.sentence);
  m.clauses=clauseSpans(row.tree,m.chars);
  meaningCache.set(row,m);
 }
 return meaningCache.get(row);
}

// Use the selected derivation for literal clause boundaries (including "dass",
// relative pronouns and auxiliaries). The MRS determines the semantic links.
function clauseSpans(tree,chars){
 const spans=[];
 function scan(node){
  if(!node.children.length){
   const offsets=[...(node.avm||[]).join(' ').matchAll(/\+FROM "(\d+)" \+TO "(\d+)"/g)];
   return offsets.length?[+offsets[0][1],+offsets.at(-1)[2]]:null;
  }
  const parts=node.children.map(scan).filter(Boolean);
  if(!parts.length)return null;
  const a=parts[0][0],b=parts.at(-1)[1];
  if(/^(RC|CP)($|[-/])/.test(node.label)&&b>a)spans.push({a,b,label:node.label,text:chars.slice(a,b).join('').trim()});
  return [a,b];
 }
 if(tree)scan(tree);
 return spans;
}

// GG projects the finite form onto its own event, including through
// auxiliaries. A missing MOOD (syncretism) never establishes a subjunctive.
function subjunctiveFeatures(props=''){
 if(!/(?:^| )MOOD: subjunctive(?: |$)/.test(props))return [];
 const tense=props.match(/(?:^| )TENSE: (\S+)/)?.[1];
 const perfect=/(?:^| )PERF: \+(?: |$)/.test(props);
 switch(tense){
  case 'pres':return perfect?['subj1','perfect']:['subj1'];
  case 'fut':return ['subj1',perfect?'futurePerfect':'futureI'];
  // The preterite stem of käme does not place the event in the past.
  case 'past':case 'pst':return perfect?['subj2','past']:['subj2'];
  case 'cond':return perfect?['subj2','would','perfect']:['subj2','would'];
  default:return ['subjunctive'];
 }
}

// Traverse handles through negation, qeq and coordination. Keep the path
// available as evidence. No anaphora or semantic role is inferred by proximity.
function semanticGraph(m){
 const {rels,index,scope}=m;
 const neg=r=>r.lemma==='neg'&&r.pos==='a';
 const coord=r=>!!r['L-INDEX']&&!!r['R-INDEX'];
 const tag=rels.find(r=>r.name==='q-tag'&&r.ARG0===index);
 const target=id=>scope.get(id)||id;
 const labels=new Set(),indices=new Set([index]);
 for(const r of rels){
  if(coord(r)){
   indices.add(r['L-INDEX']);indices.add(r['R-INDEX']);
  }
  for(const [key,val] of r.args)if(/^ARG[1-9]$/.test(key)&&/^h/.test(val))labels.add(target(val));
 }
 // A question about the same overt event adds a requested value
 // to its card. Only independent predicates need their own card.
 const verbIds=new Set(rels.filter(r=>r.pos==='v').map(r=>r.ARG0));
 const open=new Set(rels.filter(r=>r.name==='wh_q_rel').map(r=>r.ARG0));
 const measured=new Set(rels.filter(r=>r.name==='measure_rel'&&open.has(r.ARG2)).map(r=>r.ARG1));
 const events=rels.filter(r=>r.pos==='v'||(r.name==='udef_communicat_rel'&&r.ARG2)||(!(verbIds.has(r.ARG1)&&(open.has(r.ARG2)||measured.has(r.ARG0)))&&(
   r.name==='unspec_loc_rel'||
   // A copula with a predicative PP can leave only the preposition
   // carrying the finite event (e.g. „Er wäre in Berlin.“).
   (r.pos==='p'&&/^x/.test(r.ARG1)&&/\bTENSE: (pres|past|fut|cond)\b/.test(m.props.get(r.ARG0)))||
   (r.pos==='a'&&!neg(r)&&(indices.has(r.ARG0)||
     (labels.has(r.LBL)&&/^x/.test(r.ARG1)&&!rels.some(n=>n.pos==='n'&&n.LBL===r.LBL&&n.ARG0===r.ARG1)))))));
 const byIndex=id=>events.find(r=>r.ARG0===id);
 function resolve(id,seen=new Set()){
  if(!id||seen.has(id))return [];
  seen.add(id);
  const found=rels.filter(r=>r.LBL===target(id)||r.ARG0===id);
  const direct=found.filter(r=>events.includes(r));
  if(direct.length)return direct.map(v=>({v,path:[]}));
  const bridge=found.find(r=>neg(r)||coord(r)||r===tag);
  if(!bridge)return [];
  const next=coord(bridge)?[bridge['L-INDEX'],bridge['R-INDEX']]:[bridge.ARG1];
  return next.flatMap(k=>resolve(k,seen).map(x=>({v:x.v,path:[bridge,...x.path]})));
 }
 const roots=resolve(index);
 const main=byIndex(index)||roots[0]?.v;
 if(main)events.unshift(...events.splice(events.indexOf(main),1));
 return {neg,coord,tag,events,resolve,main,roots};
}

// Resolve each open value separately. GG shares unspec_loc_rel between
// time and place, and uses two representations for degree questions.
function questionValues(rels){
 const values=new Map();
 const dimensions={
  time_rel:['Zeitpunkt','Time','Wann?','When?'],
  place_rel:['Ort','Location','Wo?','Where?'],
  _cause_a_rel:['Grund','Reason','Warum?','Why?'],
  _goal_a_rel:['Ziel','Destination','Wohin?','Where to?'],
  _source_a_rel:['Herkunft','Origin','Woher?','Where from?']
 };
 const scales={
  oft:['Häufigkeit','Frequency'],häufig:['Häufigkeit','Frequency'],
  alt:['Alter','Age'],schnell:['Geschwindigkeit','Speed'],
  groß:['Größe','Size'],viel:['Menge','Quantity'],wenig:['Menge','Quantity'],
  weit:['Entfernung','Distance'],teuer:['Preis','Price']
 };
 for(const r of rels){
  const id=r.name==='abstr_deg_rel'?r.ARG0:r.ARG2;
  if(!id)continue;
  const wh=rels.find(q=>q.name==='wh_q_rel'&&q.ARG0===id);
  if(!wh&&r.name!=='unspec_loc_rel')continue;
  const type=rels.find(t=>t.ARG0===id&&t!==wh&&t.pos!=='q');
  let dimension=dimensions[r.name],scale;
  if(r.name==='unspec_loc_rel')dimension=dimensions[type?.name]||['Angabe','Detail'];
  if(r.pos==='p'&&type?.name==='time_rel')dimension=({
   seit:['Beginn','Start time','Seit wann?','Since when?'],
   ab:['Beginn','Start time','Ab wann?','Starting when?'],
   bis:['Ende','End time','Bis wann?','Until when?']
  })[r.lemma];
  if(r.pos==='p'&&type?.pos==='n'&&wh?.word){
   const phrase=[r.word,wh.word,type.word].join(' ').replace(/[?.,!]+$/,'');
   dimension=[phrase,phrase,'Welche Ergänzung passt zu „'+r.word+'“?','Which complement goes with “'+r.word+'”?'];
  }
  if(r.pos==='p'&&type?.name==='person_rel'){
   dimension=r.lemma==='mit'?['Begleitung','Companion','Mit wem?','With whom?']:
    ['Person','Person','Nach welcher Person wird gefragt?','Which person is the question about?'];
  }
  if(r.name==='abstr_apply_a_rel')dimension=r.ARG1?.startsWith('e')?
   ['Art und Weise','Manner','Wie geschieht etwas?','How does it happen?']:
   ['Eigenschaft oder Zustand','Property or state','Wie ist jemand oder etwas?','What is someone or something like?'];
  if(r.name==='measure_rel'||r.name==='abstr_deg_rel'){
   scale=rels.find(a=>a.ARG0===r.ARG1&&a!==r&&a.pos!=='q');
   dimension=scales[scale?.lemma]||['Ausmaß','Degree'];
   if(scale?.lemma==='lang')dimension=scale.word?.toLowerCase().replace(/[?.,!]+$/,'')==='lange'?
    ['Dauer','Duration']:['Länge oder Dauer','Length or duration'];
  }
  // A selected preposition can be linked through its own event index.
  // Preserve the question instead of assuming e.g. mit always means tool.
  if(type?.name==='thing_rel'&&['p','a'].includes(r.pos)&&r.word&&/^wo/i.test(r.word)){
   const prep=r.lemma.replace('ue','ü').replace('ae','ä');
   const word=r.word+'?';
   dimension=[word,word,'Was gehört hier zu „'+prep+'“?', 'What goes with the preposition “'+prep+'”?'];
  }
  if(!dimension)continue;
  const [de,en,question,english]=dimension;
  const text=L(de,en);
  const tip=question?L(question,english):
   scale?.word?L('Wie stark ist die Eigenschaft „'+scale.word+'“ ausgeprägt?',
                 'The question asks about the degree of “'+scale.word+'”.'):
   L('Die Frage lässt diese Angabe offen.','The question leaves this value open.');
  const title=de.endsWith('?')?text:L(de+' gesucht',en+' sought');
  values.set(r,{text,tip,scale,type:type?.name,proof:[r,wh,type,scale],title});
 }
 return values;
}

// Choose a question only when the reading supplies its premise.
function meaningHeading(m,cards,items,tag,attr,questions){
 const root=cards.find(c=>c.v.ARG0===m.index);
 const force=attr(m.index,'SF');
 if(tag)return L('Was soll bestätigt werden?','What is being confirmed?');
 if(root?.v.name==='unspec_loc_rel'&&force==='ques'){
  if(questions.get(root.v)?.type==='time_rel')return L('Welcher Zeitpunkt ist gesucht?','What time is being asked about?');
  if(questions.get(root.v)?.type==='place_rel')return L('Welcher Ort ist gesucht?','Which location is being asked about?');
 }
 if(cards.length>1)return L('Wie hängen die Satzteile zusammen?','How do the parts of the sentence connect?');
 if(force==='ques')return L('Wonach wird gefragt?','What is being asked?');
 if(force==='surprise')return L('Damit hätte ich nicht gerechnet!','I wasn’t expecting that!');
 if(force==='comm')return L('Wozu wird aufgefordert?','What is being requested?');
 if(!root)return L('Bedeutung und Bezüge','Meaning and connections');
 if(root.action.children.some(n=>n.kind==='negative')||m.rels.some(r=>r.pos==='q'&&r.lemma==='kein'))
  return L('Was wird verneint?','What is negated?');
 if(root.v.pos==='a')return L('Welche Eigenschaft wird beschrieben?','Which property is described?');
 const mods=items.filter(n=>n.attachment);
 if(mods.length===1)return L('Worauf bezieht sich „'+mods[0].text+'“?','What does “'+mods[0].text+'” refer to?');
 if(mods.length>1)return L('Worauf beziehen sich die Angaben?','What do the modifiers describe?');
 if(force==='prop'&&root.cols[0].kind==='person'&&root.v.frame.startsWith('n-'))
  return L('Was wird über „'+root.cols[0].text+'“ ausgesagt?','What is said about “'+root.cols[0].text+'”?');
 return L('Bedeutung und Bezüge','Meaning and connections');
}

// Derive the displayed links from shared MRS arguments, never from word order.
// Only merge adjacent, overt determiners and attributes of the same referent.
function meaningMap(m,{withLedger=true}={}){
 const {rels,scope,index,props,chars}=m;
 const {neg,coord,tag,events,resolve,main,roots}=semanticGraph(m);
 const at=id=>id&&(rels.find(r=>r.ARG0===id&&(r.pos==='n'||coord(r)||/^(named|abstr_nom|person|place|thing|time|mofy|dofw|clock_time|clock_time_hour_minute)_rel$/.test(r.name)))||
              rels.find(r=>r.ARG0===id&&r.pos!=='q'&&r.word));
 const clean=s=>s.replace(/^[(]+|[),.;:!?…]+$/gu,'').trim();
 const span=(a,b)=>clean(chars.slice(a,b).join(''));
 const sentencePart=r=>clean(r.word)||r.CARG?.replace(/^"|"$/g,'')||r.lemma||'';
 // GG uses the same silent nominal relation for ellipsis,
 // nominalised properties and other constructions. Require both
 // the referent and the label before displaying a property as its head.
 const silentHeads=new Map();
 for(const r of rels){
  if(r.name!=='abstr_nom_rel'||r.word||!r.ARG0||!r.LBL)continue;
  const modifiers=rels.filter(a=>a.pos==='a'&&a.word&&a.ARG1===r.ARG0&&a.LBL===r.LBL&&!neg(a));
  if(modifiers.length)silentHeads.set(r,modifiers.sort((a,b)=>a.a-b.a));
 }
 // In a quantity determiner the quantifier carries the word span.
 // The silent amount predicate links the noun to its degree modifier.
 const amounts=new Map();
 for(const amount of rels){
  if(!['_viel_a_rel','_wenig_a_rel'].includes(amount.name)||amount.word)continue;
  const degree=rels.find(r=>r.name==='_sehr_a_rel'&&r.ARG1===amount.ARG0&&r.LBL===amount.LBL);
  if(degree)amounts.set(amount.ARG1,[degree,amount]);
 }
 // A bound can outscope the cardinal. Follow its qeq instead of
 // reading every adjacent preposition as a quantity operator.
 const countWords=unit=>{
  const words=[];
  for(const c of rels){
   if(c.name!=='card_rel'||c.ARG1!==unit.ARG0)continue;
   if(c.LBL===unit.LBL){words.push(c);continue;}
   const bound=rels.find(b=>b.pos==='a'&&b.LBL===unit.LBL&&scope.get(b.ARG1)===c.LBL);
   if(bound)words.push(bound,c);
  }
  return words;
 };
 const entity=(r,seen=new Set())=>{
  if(coord(r)){
   if(seen.has(r))return '';
   seen.add(r);
   const left=at(r['L-INDEX']),right=at(r['R-INDEX']);
   const a=left&&entity(left,seen),b=right&&entity(right,seen);
   return a&&b?[a,clean(r.word)||'+',b].join(' '):a||b||'';
  }
  const every=rels.find(q=>q.name==='_jed_q_rel'&&q.ARG0===r.ARG0);
  const rank=every&&rels.find(o=>o.name==='ord_rel'&&o.ARG1===r.ARG0&&o.LBL===r.LBL);
  if(rank){
   const bound=rels.find(a=>['_mehr+als_a_rel','_weniger+als_a_rel'].includes(a.name)&&
    a.ARG1===r.ARG0&&a.LBL===r.LBL&&a.b<=every.a);
   return span((bound||every).a,Math.max(rank.b,r.b));
  }
  if(r.name==='subset_n_rel'){
   const det=rels.find(q=>q.pos==='q'&&q.ARG0===r.ARG0&&q.word);
   const degree=rels.find(d=>d.name.endsWith('_a_grad_rel')&&d.ARG1===r.ARG0&&d.LBL===r.LBL);
   if(det)return degree?span(degree.a,det.b):sentencePart(det);
  }
  const property=silentHeads.get(r)?.slice(-1)[0];
  if(r.a<0&&!property){
   const word=rels.find(x=>x.ARG0===r.ARG0&&x.word);
   if(word)return sentencePart(word);
   const wh=rels.some(q=>q.lemma==='wh'&&q.ARG0===r.ARG0);
   if(wh)return ({person_rel:L('Welche Person?','Which person?'),place_rel:L('Welcher Ort?','Which place?'),
    time_rel:L('Welcher Zeitpunkt?','What time?')})[r.name]||L('Gesuchte Größe','Unknown value');
   if(r.name==='abstr_nom_rel')return L('Nicht näher bestimmt','Unspecified referent');
   if(r.lemma==='pron')return L('Nicht genannt','Not expressed');
  }
  const head=property||r;
  let a=head.a;
  const degree=amounts.get(r.ARG0)?.[0];
  // Include the complete attributive AP. Follow the degree relation,
  // so an unrelated duration cannot be absorbed into the noun phrase.
  const properties=rels.filter(x=>x.pos==='a'&&x.ARG1===r.ARG0&&x.LBL===r.LBL);
  const measured=rels.filter(m=>m.name==='measure_degree_rel'&&
   properties.some(p=>p.ARG0===m.ARG1&&p.LBL===m.LBL)).map(m=>at(m.ARG2)).filter(Boolean);
  const quantity=new Set([...countWords(r),...measured,...measured.flatMap(countWords)]);
  const parts=rels.filter(x=>x.a>=0&&x.a<a&&(x===degree||(x.pos==='q'&&x.ARG0===r.ARG0)||
    properties.includes(x)||quantity.has(x)||measured.some(u=>x.pos==='q'&&x.ARG0===u.ARG0))).sort((x,y)=>y.a-x.a);
  for(const p of parts)if(p.b<=a&&!chars.slice(p.b,a).join('').trim()&&!/[,;]$/.test(p.word))a=p.a;
  return a>=0?span(a,head.b):sentencePart(head);
 };
 const attr=(id,k)=>props.get(id)?.match(new RegExp('(?:^| )'+k+': (\\S+)'))?.[1];
 const cards=[],items=[],questions=questionValues(rels);
 // In a reduced follow-up the right predicate takes the left
 // event as its argument. Full clausal coordination lacks this link.
 const followup=rels.find(c=>coord(c)&&c.ARG0===index&&rels.some(r=>
  r.ARG0===c['R-INDEX']&&r.ARG1===c['L-INDEX']&&
  (questions.has(r)||[...questions.values()].some(q=>q.scale===r))));
 function item(kind,label,text,tip,proof,id){
  const node={kind,label,text,tip,proof:[...new Set(proof.filter(Boolean))],id,n:items.length,children:[]};
  items.push(node);return node;
 }
 const quote=s=>L('„'+s+'“','“'+s+'”');
 const edges=sharedEdges(rels);
 const particle=v=>selectedParticle(rels,v)||edges.find(e=>!e.embedded&&e.left===v)?.part;
 // A coordination can be the complement of another predicate.
 const pairs=new Map();
 for(const c of rels.filter(coord)){
  const pair=parallelEvents(rels,c);
  if(!pair||!pair.copy&&!pair.common)continue;
  for(const v of pair.members)if(!pairs.has(v))pairs.set(v,pair);
  // Recursive constructions emit the innermost copy first. Restore
  // the order of the conjuncts before constructing the event cards.
  const slots=events.map((v,i)=>pair.members.includes(v)?i:-1).filter(i=>i>=0);
  if(slots.length===pair.members.length)slots.forEach((slot,i)=>events[slot]=pair.members[i]);
 }
 for(const e of edges)if(e.embedded){
  const sequence=[e.group.left,e.left,e.group.right,e.right];
  const slots=events.map((v,i)=>sequence.includes(v)?i:-1).filter(i=>i>=0);
  if(slots.length===4)slots.forEach((slot,i)=>events[slot]=sequence[i]);
  const pair={left:e.right,right:e.left,members:[e.left,e.right],joins:e.group.joins,copy:true,sharedTail:true};
  pairs.set(e.left,pair);pairs.set(e.right,pair);
 }
 const recovered=v=>pairs.get(v)?.copy&&pairs.get(v).left!==v;
 const shared=v=>pairs.get(v)?.sharedTail;
 // The lexical frame and both MRS links must be present. Word order
 // and the presence of an article do not identify a support construction.
 const support=new Map();
 for(const v of rels.filter(r=>r.pos==='v'&&r.ARG2&&r.ARG3)){
  const [noun,prep,...extra]=v.frame.split('-');
  if(extra.length||at(v.ARG2)?.lemma!==noun||
     !rels.some(p=>p.name==='_'+prep+'_p_sel_rel'&&p.ARG2===v.ARG3))continue;
  const phrase=noun[0].toUpperCase()+noun.slice(1)+' '+v.lemma;
  const sense={
   'Rücksicht nehmen':L('berücksichtigen','take into account'),
   'Einfluss nehmen':L('beeinflussen','influence'),
   'Bezug nehmen':L('sich beziehen','refer'),
   'Wert legen':L('wichtig finden','attach importance'),
   'Abstand nehmen':L('von etwas absehen','refrain')
  }[phrase];
  if(sense)support.set(v,{phrase,sense});
 }
 const eventName=r=>{
  if(support.has(r))return support.get(r).phrase;
  if(r.name==='udef_communicat_rel'&&r.ARG2)return L('äußert sich','speaks');
  if(shared(r))return sentencePart(pairs.get(r).left);
  if(recovered(r))return senseGlosses.get(r.name)?.lemma||r.lemma.split('-')[0].replaceAll('+','');
  const part=particle(r);
  return part?sentencePart(r)+' … '+sentencePart(part):sentencePart(r)||L('Vorgang','Event');
 };
 // Summarize both role assignments without guessing a missing inflection.
 function pairedContent(branches){
  if(branches.length<2)return;
  const pair=pairs.get(branches[0].v);
  if(!pair?.copy||pair.members.length!==branches.length||branches.some((x,i)=>pair.members[i]!==x.v))return;
  const lines=[];
  for(const v of pair.members){
   const roles=[v.ARG1,v.ARG2,...(v.ARG3?[v.ARG3]:[])].map(at);
   if(roles.some(r=>!r))return;
   lines.push(entity(roles[0])+' → '+roles.slice(1).map(r=>entity(r)).join(', '));
  }
  return sentencePart(pair.left)+' · '+lines.join(' · ');
 }
 const actor=L('Wer oder was?','Who or what?');
 const cases={n:actor,a:L('Wen oder was?','Whom or what?'),d:L('Wem?','To whom?'),g:L('Wessen?','Whose?')};
 const passiveOf=v=>rels.find(r=>r.name==='parg_d_rel'&&r.ARG1===v.ARG0);
 const roleLabel=(v,n)=>{
  if(v.name==='udef_communicat_rel'&&n===1)return L('Quelle','Source');
  if(n===2&&['_laufen_v_n-a_rel','_gehen_v_n-a-sein_rel','_wandern_v_n-a-sein_rel'].includes(v.name)){
   const ref=at(v.ARG2);
   if(ref?.pos==='n'&&ref.lemma!=='pron'){
    if(/rekord|bestzeit|bestmarke/.test(ref.lemma))return L('Leistung','Performance');
    return L('Strecke','Distance');
   }
  }
  // The two accusatives of fragen have different roles even when
  // extraction, scrambling or passive changes their surface order.
  if(v.lemma==='fragen'&&v.pos==='v'){
   if(n===2&&['n-a-a-haben','n-a-h-haben','n-a-nach-haben'].includes(v.frame))
    return L('Befragte Person','Who was asked');
   if(n===3&&v.frame==='n-a-a-haben')return L('Frageinhalt','What was asked');
  }
  if(passiveOf(v)&&n===1)return L('Von wem?','By whom?');
  if(passiveOf(v)?.ARG2===v['ARG'+n])return L('Wer oder was?','Who or what?');
  if((v.frame.startsWith('modal')||v.frame.startsWith('result-'))&&n===1)return actor;
  if(v.pos==='p')return n===1?actor:L('Bezugspunkt','Reference point');
  if(v.pos==='a'||v.name==='unspec_loc_rel')return L('Worum geht es?','What is described?');
  // GG orders individual arguments before clausal handles in some frames
  // (e.g. erzählen_n-h-d has ARG2 = recipient, ARG3 = content).
  const slots=v.frame.split('-').filter(x=>!['h','haben','sein'].includes(x));
  const c=slots[Object.keys(v).filter(k=>/^ARG[1-9]$/.test(k)&&+k[3]<n&&/^[xi]/.test(v[k])).length];
  return cases[c]||L('Beteiligt','Participant');
 };
 function participant(v,n){
  const id=v['ARG'+n];
  if(!id)return;
  const arg=at(id);
  // The relative argument may be selected through a pronominal PP.
  const relativePrep=rels.find(p=>p.ARG0===id&&p.pos==='p'&&p.frame==='sel');
  const fact=rels.find(r=>r.name==='clausal_antecedent_rel'&&r.ARG0===(relativePrep?.ARG2||id));
  if(fact){
   const source=resolve(fact.ARG1)[0]?.v;
   const ref=source?quote(eventName(source)):L('dem Hauptsatz','the main clause');
   return item('person',relativePrep?sentencePart(relativePrep):roleLabel(v,n),
    L('Die vorherige Aussage','The preceding statement'),
    L('Gemeint ist der gesamte Sachverhalt im Satz mit '+ref+'.',
      'This refers to the whole situation described in the clause with '+ref+'.'),
    [fact,relativePrep,v,source],fact.ARG0);
  }
  const force=attr(v.ARG0,'SF');
  if(n===1&&force==='surprise'){
   if(!arg?.word)return;
   return item('person',L('Teil der Wendung','Part of the expression'),entity(arg),
    L('„Einer“ steht im Nominativ. Die Wendung drückt Staunen aus. Wer genau schauen soll, spielt hier keine Rolle.',
      '“Einer” is nominative. The expression conveys surprise. It does not identify anyone who should look.'),[arg,v],id);
  }
  if(n===1&&force==='comm'&&v.pos==='v'&&attr(id,'PERS')==='2'&&!arg?.word){
   const pro=rels.find(r=>r.ARG0===id&&['pron_rel','pron_n_rel'].includes(r.name));
   if(pro)return item('person',L('Angesprochen','Addressed to'),attr(id,'NUM')==='pl'?'ihr':'du',
    L('Die Verbform zeigt, wer angesprochen wird. Das Pronomen ist mitgemeint.',
      'The verb form indicates who is addressed. The pronoun is implicit.'),[pro,v],id);
  }
  if(n===1&&force==='comm'&&arg?.word&&['abstr_nom_rel','_person_n_rel','_pron_n_ppro_rel'].includes(arg.name)){
   return item('person',L('Wer soll handeln?','Who should act?'),entity(arg),
    L('Diese Angabe grenzt ein, an wen sich die Aufforderung richtet.',
      'This expression identifies the intended addressee of the request.'),[arg,v],id);
  }
  // A wh quantifier can carry the only surface span for an abstract
  // argument. Distinguish the requested information from an omitted agent.
  if(!arg?.word){
   const wh=rels.find(r=>r.name==='wh_q_rel'&&r.ARG0===id&&r.word);
   if(wh&&(!arg||arg.name==='thing_rel'||v.name==='_fragen_v_n-a-a-haben_rel'))return item('person',roleLabel(v,n),sentencePart(wh),
    L('Dieses Fragewort zeigt, welche Information die Antwort liefern soll.',
      'This question word identifies the information the answer should supply.'),[v,wh,arg],id);
  }
  if(arg&&/^x/.test(id)){
   const prep=rels.find(r=>r.pos==='p'&&r.frame==='sel'&&r.ARG2===id&&!(r.lemma==='von'&&passiveOf(v))&&r.word);
   const edge=edges.find(e=>e.left===v&&e.copy.ARG0===id);
   const text=edge?(prep?sentencePart(prep)+' ':'')+entity(arg)+' ['+sentencePart(edge.noun)+']':
    prep&&prep.b<=arg.a?span(prep.a,arg.b):entity(arg);
   if(!text)return;
   const topic=prep?.lemma==='nach'&&v.lemma==='fragen'&&
    ((v.frame==='n-a-nach-haben'&&n===3)||(v.frame==='n-nach-haben'&&n===2));
   const frame=support.get(v);
   const label=frame&&n===2?L('Teil der Wendung','Part of the expression'):topic?L('Fragethema','Question topic'):prep?L('Ergänzung mit „'+sentencePart(prep)+'“','Complement with “'+sentencePart(prep)+'”'):roleLabel(v,n);
   const determiner=rels.find(r=>r.pos==='q'&&r.ARG0===id&&r.word);
   const kind=determiner?.lemma;
   const detail={
    def:L('Der bestimmte Artikel verweist auf etwas, das man im Zusammenhang erkennen kann.','The definite article points to something identifiable in context.'),
    ein:L('Der unbestimmte Artikel führt eine Person oder Sache ein.','The indefinite article introduces a person or thing.'),
    kein:L('Das Wort '+quote(determiner?.word)+' verneint die ganze Wortgruppe.','The word '+quote(determiner?.word)+' negates the whole noun phrase.')
   }[kind];
   const info=topic?L(quote(text)+' gibt an, worüber die fragende Person Auskunft möchte. Die Präposition gehört hier zu „fragen nach“.',
     quote(text)+' identifies what the person is asking about. The preposition belongs to “fragen nach”.'):
    !label.endsWith('?')?L(quote(text)+' ist eine Ergänzung zu '+quote(eventName(v))+'.',quote(text)+' is a complement of '+quote(eventName(v))+'.'):L('Bei '+quote(eventName(v))+' beantwortet '+quote(text)+' die Frage „'+label+'“.',
                'For '+quote(eventName(v))+', '+quote(text)+' answers the question “'+label+'”.');
   const modifiers=silentHeads.get(arg)||[];
   const explanation=frame&&n===2?L(quote(frame.phrase)+' bedeutet hier '+quote(frame.sense)+'.',
     quote(frame.phrase)+' here means '+quote(frame.sense)+'.'):edge?L('Das Nomen in eckigen Klammern steht erst im zweiten Teil. Beide Adjektive beziehen sich auf unterschiedliche Dinge.',
     'The noun in brackets appears in the second part. Each adjective describes a different referent.'):modifiers.length?L('Hier steht ein Adjektiv für die ganze Nominalgruppe. Ein eigenes Nomen ist nicht ausgesprochen.',
     'An adjective stands for the whole noun phrase here. There is no overt noun.'):null;
   const number=pairs.has(v)&&n===1&&arg.lemma==='pron'&&text.toLowerCase()==='sie'&&attr(id,'PERS')==='3'?
    {sg:L('Einzahl','Singular'),pl:L('Mehrzahl','Plural')}[attr(id,'NUM')]:null;
   return item('person',number?label+' · '+number:label,text,[info,explanation,detail].filter(Boolean).join(' '),[arg,v,determiner,prep,...(amounts.get(id)||[]),...modifiers,edge?.noun,edge?.copy],id);
  }
  if(/^h/.test(id)){
   // Raising may expose both the predicate label and a handle qeq
   // to that label. Keep the scoped argument for the evidence panel.
   if(n===1&&!questions.has(v)&&scope.get(v.ARG2)===id)return;
   const branches=resolve(id).filter(o=>o.v!==v);
   if(!branches.length)return;
   const modal=v.frame.startsWith('modal');
   const result=v.frame.startsWith('result-');
   const text=pairedContent(branches)||branches.map(x=>eventName(x.v)).join(' · ');
   const state=v.name==='_bleiben_v_sein_rel'&&branches.every(x=>x.v.pos==='a');
   // Only the lexical frame identifies a selected correlate. A free
   // anaphoric PP in the same sentence is not evidence for this link.
   const marker=v.pos==='v'&&v.frame.match(/^(?:[nd]-)?(?:refl-)?(um|auf|an|von|mit|über|für|zu)-h-(?:expl-)?(?:sein|haben)$/)?.[1];
   const proform=marker&&'da'+(/^[auü]/.test(marker)?'r':'')+marker;
   const question=proform&&branches.some(b=>attr(b.v.ARG0,'SF')==='ques');
   const progress=v.name==='_sein_v_n-progress-h-sein_rel';
   const ability=v.name==='_sein_v_n-ability-h-sein_rel';
   const presented=v.frame==='refl-state-haben'&&n===2;
   const experienced=v.name==='_fühlen_v_refl-haben_rel'&&n===2;
   const content=v.pos==='a'&&n===2&&/^x/.test(v.ARG1)&&
    branches.some(b=>b.v.pos==='v'&&attr(b.v.ARG0,'TENSE')!=='untensed');
   const label=presented?L('Wie tritt die Person auf?','How do they come across?'):
    experienced?L('Wie fühlt sich die Person?','How do they feel?'):
    content?L('Inhalt zu '+quote(eventName(v)),'Content linked to '+quote(eventName(v))):
    progress?L('Was ist im Gang?','What is in progress?'):
    ability?L('Was ist möglich?','What can they do?'):
    proform?L((question?'Frage':'Inhalt')+' zu '+quote(proform),
              (question?'Question':'Content')+' linked to '+quote(proform)):
    state?L('Was bleibt bestehen?','What stays the same?'):
    result?L('Mit welchem Ergebnis?','With what result?'):
    modal?L('Welcher Vorgang?','Which event?'):L('Welcher Inhalt?','What content?');
   const node=item('clause',label,text,
    presented?L(quote(text)+' beschreibt, wie jemand nach außen wirkt. Das tatsächliche Empfinden bleibt offen.',
      quote(text)+' describes how someone appears to others. Their actual feelings remain open.'):
    experienced?L(quote(text)+' bezeichnet den empfundenen Zustand.',
      quote(text)+' describes the state the person experiences.'):
    content?L('Der Satz mit '+quote(text)+' ergänzt das Adjektiv '+quote(eventName(v))+'.',
      'The clause containing '+quote(text)+' completes the adjective '+quote(eventName(v))+'.'):
    progress?L('„Dabei sein“ zeigt, dass der Vorgang mit '+quote(text)+' bereits läuft.',
      '“Dabei sein” presents the event with '+quote(text)+' as ongoing.'):
    ability?L('„In der Lage sein“ besagt, dass die Person oder Sache die Voraussetzungen für '+quote(text)+' erfüllt.',
      '“In der Lage sein” expresses the ability to perform the action with '+quote(text)+'.'):
    proform?L(quote(proform)+' verweist auf den Satz mit '+quote(text)+'. Er ergänzt '+quote(eventName(v))+'.',
      quote(proform)+' points to the clause containing '+quote(text)+'. That clause completes '+quote(eventName(v))+'.'):
    state?L('„'+text+'“ beschreibt die Eigenschaft, die bestehen bleibt.',
      '“'+text+'” describes the property that persists.'):
    result?L(quote(text)+' beschreibt den Zustand, der durch die Handlung entsteht.',
      quote(text)+' describes the state caused by the action.'):
    L('Der Teil mit '+quote(text)+' gibt den Inhalt von '+quote(eventName(v))+' an.',
      'The part containing '+quote(text)+' gives the content of '+quote(eventName(v))+'.'),
    [v,...branches.flatMap(x=>[...x.path,x.v])],id);
   if(state)node.linkLabel=L('Bleibende Eigenschaft bei','Continuing property of');
   node.targets=branches.map(x=>x.v);
   return node;
  }
  if(/^[ixu]/.test(id)&&v.pos==='v'){
   const node=item('open',roleLabel(v,n),L('Offen','Unspecified'),
    L('Für diese Rolle nennt ACE in dieser Lesart keinen eindeutigen Bezug.',
      'ACE leaves this role unbound in this reading.'),[v],id);
   node.slot='ARG'+n;
   return node;
  }
 }
 for(const v of events){
  const requested=questions.get(v),adj=v.pos==='a';
  const cols=[];
  const first=participant(v,1);
  if(first&&first.kind!=='clause')cols.push(first);
  const name=eventName(v);
  const surprise=attr(v.ARG0,'SF')==='surprise';
  const gloss=senseGlosses.get(v.name);
  const lemma=gloss?.lemma||v.lemma?.replaceAll('+','');
  const action=item('event',surprise?L('Redewendung','Idiom'):requested?L('Gesucht','Requested'):adj?L('Wie ist es?','What is it like?'):L('Was passiert?','What happens?'),
   requested?requested.text:name,
   surprise?L('Die Verbform ist ein Imperativ. Mit dieser Wendung zeigt die sprechende Person, dass sie etwas überrascht.',
     'The verb is in the imperative. The speaker uses this expression to convey surprise.'):
   requested?requested.tip:
   v.estimated?L('Die Wortart ist geschätzt. ACE nutzt dafür einen allgemeinen Lexikoneintrag.',
     'The part of speech is predicted. ACE uses a generic lexical entry here.'):
   v.pos==='p'?L('Die Präposition setzt die beiden Ausdrücke zueinander in Beziehung.','The preposition relates the two expressions.'):
   adj?L('Dieses Wort beschreibt eine Eigenschaft.','This word describes a property.'):
   gloss?L('„'+lemma+'“ bedeutet hier „'+gloss.gloss()+'“.','Here “'+lemma+'” means “'+gloss.gloss()+'”.'):
   L('Das Verb '+quote(name)+' verbindet die Beteiligten. Seine Grundform ist '+quote(lemma)+'.',
     'The verb '+quote(name)+' connects the participants. Its dictionary form is '+quote(lemma)+'.'),requested?.proof||[v,particle(v)],v.ARG0);
  if(v.name==='udef_communicat_rel'&&v.ARG2){
   action.label=L('Mitverstanden','Understood');
   action.tip=L('Die Quellenangabe ordnet das Zitat einer Person oder Institution zu. Ein Redeverb ist mitgemeint.',
     'The attribution links the quotation to a person or institution. A reporting verb is implicit.');
  }
  if(shared(v)||recovered(v)){
   const parallel=pairs.get(v);
   action.label=shared(v)?L('Gemeinsames Verb','Shared verb'):L('Mitverstanden','Understood');
   action.tip=shared(v)?L('Das Verb '+quote(name)+' steht einmal am Ende und beschreibt alle verbundenen Vorgänge.',
     'The verb '+quote(name)+' appears once at the end and describes all linked events.'):
     L('Hier ist das Verb aus dem ersten Teil mitgemeint. Die Grundform ist '+quote(name)+'.',
       'The verb from the first part is understood here. Its dictionary form is '+quote(name)+'.');
   action.proof=[...parallel.members,...parallel.joins];
  }
  if(gloss?.source&&lemma.includes(' '))action.sense=gloss;
  // The judge belongs to the degree relation. The property itself
  // still takes the thing being assessed as its first argument.
  const degree=adj&&rels.find(r=>r.ARG1===v.ARG0&&r.ARG2&&
    ['_zu_a_rel','_allzu_a_rel','_genug_a_rel'].includes(r.name));
  const judge=degree&&at(degree.ARG2);
  if(judge&&entity(judge)){
   const text=entity(judge);
   const enough=degree.name==='_genug_a_rel';
   const word=sentencePart(degree);
   action.text=enough?name+' '+word:word+' '+name;
   action.proof.push(degree);
   action.tip=enough?L('Die Eigenschaft erreicht das erforderliche Maß.',
     'The property reaches the required degree.'):
     L('Die Eigenschaft überschreitet hier eine Grenze.','The property exceeds a limit here.');
   cols.push(action);
   cols.push(item('person',L('Perspektive','Perspective'),text,
     L(quote(text)+' steht im Dativ. Aus dieser Sicht wird beurteilt, ob das Maß passt.',
       quote(text)+' is in the dative. The degree is assessed from this point of view.'),
     [judge,degree,v,rels.find(q=>q.ARG0===degree.ARG2&&q.pos==='q')],degree.ARG2));
  }else cols.push(action);
  if(first?.kind==='clause')cols.push(first);
  for(const i of Object.keys(v).filter(k=>/^ARG[2-9]$/.test(k)).map(k=>+k[3]).sort()){
   if(requested&&i===2)continue;
   const other=participant(v,i);
   if(other)cols.push(other);
  }
  const passive=passiveOf(v);
  if(passive&&cols.length>1){
   // Display the German passive in surface order, preserving the MRS roles.
   const patient=cols.find(c=>c.id===passive.ARG2);
   if(patient&&first&&first.kind==='person'&&patient!==first){
    cols.splice(cols.indexOf(patient),1);cols.splice(cols.indexOf(first),1);
    cols.unshift(patient);cols.push(first);
    const by=rels.find(r=>r.lemma==='von'&&r.ARG2===first.id);
    if(by&&by.a>=0&&by.b<=first.proof[0].a){
     first.text=span(by.a,first.proof[0].b);first.proof.push(by);
     first.tip=L(quote(first.text)+' nennt die handelnde Person oder Ursache im Passiv.',quote(first.text)+' identifies the actor or cause in the passive.');
    }
   }
  }
  const features=[];
  if(passive&&attr(v.ARG0,'--PSV')==='apsv')features.push('passive');
  const tense=attr(v.ARG0,'TENSE'), perfect=attr(v.ARG0,'PERF')==='+';
  const mood=subjunctiveFeatures(props.get(v.ARG0));
  if(mood.length)features.push(...mood);
  else if(tense==='fut')features.push(perfect?'futurePerfect':'future');
  else if(perfect)features.push(['past','pst'].includes(tense)?'pastPerfect':'perfect');
  else if(tense==='pres')features.push('present');
  else if(['past','pst'].includes(tense))features.push('past');
  const clause=m.clauses?.find(s=>s.a<=v.a&&v.b<=s.b);
  cards.push({v,action,cols,features,clause,links:[]});
 }
 // A prepositional phrase can itself contain another modifier. Index its
 // object as a possible attachment point, including when it occurs later
 // in the MRS list. Repeated passes stop when no new objects are reachable.
 const followupScale=new Set([...questions.values()].map(q=>q.scale).filter(r=>r&&followup?.['R-INDEX']===r.ARG0));
 const anchors=cards.flatMap(c=>c.cols.filter(n=>n.kind==='person'||n.kind==='event')
    .map(n=>({node:n,ref:n.proof[0],text:n.text,id:n.id})));
 const relativeDay=part=>part?.pos==='n'&&rels.find(d=>d.pos==='a'&&d.ARG1===part.ARG0&&d.LBL===part.LBL&&
    ['vorgestern','gestern','heute','morgen','übermorgen','überübermorgen'].includes(d.lemma));
 function anchorFor(id,r){
  return anchors.filter(a=>a.id===id).sort((a,b)=>
   Number(b.ref.LBL===r.LBL)-Number(a.ref.LBL===r.LBL)||Math.abs(a.ref.a-r.a)-Math.abs(b.ref.a-r.a))[0];
 }
 const pending=new Set(rels.filter(r=>r.pos==='p'&&r.frame!=='sel'&&r.word&&!questions.has(r)&&!events.includes(r)));
 for(let previous=-1;pending.size&&pending.size!==previous;){
  previous=pending.size;
  for(const r of pending){
   const object=at(r.ARG2),anchor=anchorFor(r.ARG1,r);
   const duration=r.name==='_lang_p_temp_rel';
   if(!anchor||!object||(duration?object.b>r.a:object.a<r.b))continue;
   pending.delete(r);
   const {node:target,ref:host,text:hostText}=anchor,isEvent=target.kind==='event';
   const region=rels.find(x=>x.pos==='a'&&['region','interval'].includes(x.frame)&&
    x.ARG1===r.ARG0&&x.b<=r.a&&x.word);
   const text=region?span(region.a,object.b):duration?entity(object)+' '+sentencePart(r):
     coord(object)?sentencePart(r)+' '+entity(object):span(r.a,object.b);
   const freeNach=isEvent&&r.lemma==='nach'&&['fragen','fragen-nach'].includes(host.lemma);
   const calendar=/^(?:mofy|dofw|clock_time(?:_hour_minute)?)_rel$/.test(object.name)||
     /^(?:frühling|sommer|herbst|winter)$/iu.test(object.lemma);
   const temporal=region?.frame==='interval'||['temp','time'].includes(r.frame)||relativeDay(object)||(calendar&&/^(?:in|an|um|bis|seit|ab|vor|nach|von|gegen)$/.test(r.lemma));
   const standard=r.name==='_wie_p_compare_rel',example=r.name==='_wie_p_example_rel';
   const label=duration?L('Wie lange?','How long?'):standard?L('Vergleich','Comparison'):example?L('Beispiel','Example'):temporal?L('Wann?','When?'):freeNach?L('Freie Angabe','Optional modifier'):r.frame.startsWith('loc')?L('Wo?','Where?'):r.frame.startsWith('dir')?L('Wohin?','Where to?'):
     isEvent?L('Zum Vorgang','About the event'):L('Zur Wortgruppe','About the noun');
   const inline=host.b<=r.a&&!chars.slice(host.b,r.a).join('').trim();
   let tip=isEvent?L('Die Angabe beschreibt den Vorgang '+quote(hostText)+' näher.',
                    'The phrase adds detail to the event '+quote(hostText)+'.'):
     L('Die Angabe beschreibt '+quote(hostText)+' näher.', 'The phrase describes '+quote(hostText)+'.');
   if(!isEvent&&inline)tip+=L(' Zusammen bilden sie die Gruppe '+quote(hostText+' '+text)+'.',
                               ' Together they form the phrase '+quote(hostText+' '+text)+'.');
   if(duration)tip=L(quote(text)+' gibt an, wie lange der Vorgang oder Zustand dauert.',
     quote(text)+' gives the duration of the event or state.');
   if(example)tip=L(quote(entity(object))+' ist ein Beispiel für '+quote(hostText)+'.',
     quote(entity(object))+' is an example of '+quote(hostText)+'.');
   if(standard)tip=L(quote(text)+' nennt den Vergleichsmaßstab für '+quote(hostText)+'.',
     quote(text)+' gives the standard of comparison for '+quote(hostText)+'.');
   if(freeNach)tip=L(quote(text)+' beschreibt hier die Umstände des Fragens. Das kann etwa eine zeitliche Abfolge sein. Welche gemeint ist, ergibt sich erst aus dem Kontext.',
    quote(text)+' describes the circumstances of asking. It could indicate a sequence in time. The context determines the intended sense.');
   if(isEvent&&r.lemma==='mit'){
    tip+=L(' „Mit“ kann ein Hilfsmittel oder eine Begleitung angeben.',
           ' “Mit” can indicate an instrument or a companion.');
    // Give an illustrative question only when the entire simple clause can
    // be recovered without inflecting words or silently dropping negation.
    const card=cards.find(c=>c.action===target);
    if(cards.length===1&&card.cols.length===3&&host.frame.startsWith('n-a-')&&
       !passiveOf(host)&&!rels.some(neg)&&!tag&&attr(host.ARG0,'SF')==='prop'){
     const [who,,what]=card.cols;
     const clause=who.text+' '+hostText+' '+what.text;
     if(span(0,r.a)===clause&&span(r.a,chars.length)===text){
      const subject=who.text.replace(/^(Der|Die|Das|Ein|Eine|Er|Ich|Wir|Du|Es|Sie)\b/,x=>x.toLowerCase());
      const q=quote('Womit '+hostText+' '+subject+' '+what.text+'?');
      tip=L('Wenn ein Hilfsmittel gemeint ist, beantwortet der Zusatz die Frage '+q,
            'It describes the verb '+quote(hostText)+'. If an instrument is meant, the phrase answers the question '+q);
     }
    }
   }
   const node=item('extra',label,text,tip,duration?[r,host,object,...countWords(object)]:[r,host,object,region],r.ARG1);
   node.attachment={key:[r.a,r.b,r.name].join('/'),target:hostText,anchor:host.a};
   target.children.push(node);
   anchors.push({node,ref:object,text:entity(object),id:r.ARG2});
  }

 }
 // Follow the degree and the selected marker to the same standard.
 // An independent role phrase or temporal clause also uses “als”.
 const compared=new Set();
 for(const degree of rels.filter(r=>['comp_rel','_mehr_a_rel','_weniger_a_rel'].includes(r.name)&&r.ARG2)){
  const amount=degree.name!=='comp_rel',quality=amount?degree:at(degree.ARG1);
  const standard=at(degree.ARG2)||rels.find(r=>r.name==='comparison_event_rel'&&r.ARG0===degree.ARG2);
  const marker=rels.find(r=>r.name==='_als_p_sel_rel'&&r.ARG1===degree.ARG0&&r.ARG2===degree.ARG2);
  if(!marker||!quality||!standard)continue;
  const predicative=events.includes(quality);
  const anchor=anchorFor(predicative?quality.ARG0:quality.ARG1,quality);
  if(!anchor)continue;
  const proof=[quality,degree,marker,standard];
  let target;
  if(standard.name==='comparison_event_rel'){
   // A time or PP modifies the implicit situation. A participle
   // instead takes its label as the content of an expectation.
   const modifier=rels.find(r=>(r.word||r.name==='unspec_temp_rel')&&r.ARG1===standard.ARG0&&r.LBL===standard.LBL);
   const attitude=rels.find(r=>r.pos==='v'&&r.ARG2===standard.LBL&&r.LBL===degree.LBL);
   const source=modifier||attitude;
   if(!source)continue;
   const object=modifier&&modifier.ARG2&&at(modifier.ARG2);
   target=object&&!source.word?entity(object):
    object&&object.b>=source.b?span(source.a,object.b):sentencePart(source);
   proof.push(source,object);
   compared.add(source);
  }else target=entity(standard);
  const text=[predicative?'':sentencePart(quality),marker.word?sentencePart(marker):'als',target].filter(Boolean).join(' ');
  const tip=L('Der Maßstab für '+quote(sentencePart(quality))+' ist hier '+quote(target)+'.',
    'The standard for '+quote(sentencePart(quality))+' is '+quote(target)+'.');
  const node=item('extra',L('Vergleich','Comparison'),text,tip,proof,degree.ARG0);
  anchor.node.children.push(node);
  anchors.push({node,ref:standard,text:target,id:degree.ARG2});
  compared.add(quality);
 }
 for(const r of rels){
  if(compared.has(r))continue;
  if(r.name==='serial_label_rel'){
   const anchor=anchorFor(r.ARG1,r),label=at(r.ARG2);
   const link=rels.find(x=>x.name==='unspec_mod_rel'&&x.ARG1===r.ARG2);
   const number=link&&rels.find(x=>x.name==='card_rel'&&x.ARG1===link.ARG2);
   if(anchor&&label&&number){
    const text=span(label.a,number.b);
    const tip=L(quote(text)+' kennzeichnet '+quote(anchor.text)+'. Die Zahl dient der Identifikation.',
      quote(text)+' identifies '+quote(anchor.text)+'. The number is a label.');
    anchor.node.children.push(item('extra',L('Kennzeichnung','Identifier'),text,tip,
      [r,label,link,number,anchor.ref],r.ARG2));
   }
   continue;
  }
  if(r.name==='appos_rel'){
   const anchor=anchorFor(r.ARG1,r),other=at(r.ARG2);
   if(anchor&&other&&other!==anchor.ref){
    const text=entity(other);
    const tip=other.word.startsWith('(')?
     L('Die Angabe zu '+quote(anchor.text)+' kann etwa eine Kurzform oder eine Zugehörigkeit ausdrücken.',
       'This detail about '+quote(anchor.text)+' can give a short form or an affiliation.'):
     L('Dieser Zusatz beschreibt '+quote(anchor.text)+' genauer.',
       'This phrase gives more information about '+quote(anchor.text)+'.');
    const node=item('extra',L('Zusatz','Additional detail'),text,tip,[r,other,anchor.ref],r.ARG2);
    anchor.node.children.push(node);
    anchors.push({node,ref:other,text,id:r.ARG2});
   }
   continue;
  }
  if(r.name==='distance_rel'){
   const anchor=anchorFor(r.ARG1,r),unit=at(r.ARG2);
   if(anchor&&unit){
    anchor.node.children.push(item('extra',L('Strecke','Distance'),entity(unit),
     L('Diese Angabe misst den zurückgelegten Weg.', 'This measures the distance travelled.'),
     [r,unit,...countWords(unit),anchor.ref],r.ARG2));
   }
   continue;
  }
  if(r.name==='measure_degree_rel'){
   const property=rels.find(p=>p.pos==='a'&&p.ARG0===r.ARG1&&p.LBL===r.LBL),unit=at(r.ARG2);
   const anchor=anchorFor(r.ARG1,r)||(property&&anchorFor(property.ARG1,property));
   if(anchor&&unit&&property){
    const numbers=countWords(unit);
    const axis=({weit:L('Strecke','Distance'),hoch:L('Höhe','Height'),tief:L('Tiefe','Depth')})[property.lemma];
    const label=axis|| (unit.name.startsWith('_grad')?L('Temperatur','Temperature'):
     property.lemma==='alt'?L('Alter','Age'):property.lemma==='schwer'?L('Gewicht','Weight'):
     /^(jahr|monat|woche|tag|stunde|minute|sekunde)$/.test(unit.lemma)?L('Dauer','Duration'):
     L('Maß','Measurement'));
    anchor.node.children.push(item('extra',label,entity(unit),
     L('Der Messwert gibt an, was '+quote(sentencePart(property))+' hier genau bedeutet.',
       'The measurement specifies the degree expressed by '+quote(sentencePart(property))+'.'),
     [r,unit,...numbers,property,anchor.ref],r.ARG2));
   }
   continue;
  }
  if(r.name==='parenthetic_number_rel'){
   const anchor=anchorFor(r.ARG1,r),value=r.CARG?.replace(/^"|"$/g,'');
   if(anchor&&value){
    anchor.node.children.push(item('extra',L('Klammerangabe','Parenthetical number'),value,
     L('Die Zahl bezieht sich auf '+quote(anchor.text)+'. Sie kann das Alter angeben oder etwa im Sport ein Ergebnis.',
       'The number refers to '+quote(anchor.text)+'. It can indicate age or, in sports, a result.'),[r,anchor.ref],r.ARG1));
   }
   continue;
  }
  const value=questions.get(r);
  if(value&&!events.includes(r)){
   const scale=value.scale;
   const bridge=scale&&rels.find(t=>t.name==='subord_rel'&&t.ARG2===scale.LBL);
   const selected=r.frame==='sel'&&cards.find(c=>Object.keys(c.v).some(k=>/^ARG[1-9]$/.test(k)&&c.v[k]===r.ARG0));
   const anchor=anchorFor(r.ARG1,r)||(scale&&anchorFor(scale.ARG1,r))||(bridge&&anchorFor(bridge.ARG1,r))||
    (selected&&{node:selected.action,ref:selected.v,id:selected.v.ARG0});
   if(anchor){
    const join=followup&&followup['R-INDEX']===(scale||r).ARG0?followup:null;
    const tip=join?value.tip+' '+L('Die zweite Frage bezieht sich ebenfalls auf '+quote(anchor.text)+'. Das Verb wird mitverstanden.',
     'The second question also refers to '+quote(anchor.text)+'. The verb is understood.'):value.tip;
    anchor.node.children.push(item('extra',L('Gesucht','Requested'),value.text,tip,
     [...value.proof,join,bridge,anchor.ref],anchor.id));
    continue;
   }
  }
  if(r.name==='unspec_mod_rel'){
   const anchor=anchorFor(r.ARG1,r),part=at(r.ARG2);
   const day=relativeDay(part);
   // The generic modifier relation is also used for dates. Require
   // two overt nominal anchors, the content label and a measure cue.
   const content=at(r.ARG1);
   if(!day&&part?.pos==='n'&&content?.pos==='n'&&part.a>=0&&part.b<=content.a&&
      content.LBL===r.LBL&&part.ARG0!==content.ARG0){
    const cues=rels.filter(n=>n.name==='card_rel'&&n.ARG1===part.ARG0&&n.LBL===part.LBL);
    const det=rels.find(n=>n.pos==='q'&&n.ARG0===part.ARG0&&n.word);
    if(cues.length||/^(?:million|milliarde|billion|paar|stück|liter|gramm|kilo|kilogramm|tasse|glas-thing|flasche|tonne)$/iu.test(part.lemma)){
     const size=entity(part),what=entity(content),unit=anchorFor(r.ARG2,r);
     const tip=L(quote(size)+' gibt die Menge von '+quote(what)+' an.',
                 quote(size)+' indicates the quantity of '+quote(what)+'.');
     const proof=[r,content,part,det,...cues];
     if(anchor)anchor.node.children.push(item('extra',L('Menge','Amount'),size,tip,proof,r.ARG2));
     else if(unit)unit.node.children.push(item('extra',L('Wovon?','Of what?'),what,tip,proof,r.ARG1));
    }
   }
   if(anchor&&day){
    const text=entity(part);
    anchor.node.children.push(item('extra',L('Wann?','When?'),text,
     L(quote(text)+' gibt an, wann der Vorgang stattfindet.',quote(text)+' specifies when the event takes place.'),
     [r,day,part,anchor.ref],r.ARG1));
   }
  }
  if(r.name==='member_of_rel'||r.name==='fraction_of_rel'){
   const fraction=r.name==='fraction_of_rel';
   const anchor=anchorFor(r.ARG1,r),group=at(r.ARG2);
   // In a supplement the group is the argument of the verb.
   // The member may be singular and need not be a clause argument.
   const host=!fraction&&!anchor&&anchorFor(r.ARG2,r),member=at(r.ARG1);
   if(host&&member){
    const text=entity(member);
    const node=item('extra',L('Darunter','Among them'),text,
     L(quote(text)+' gehört zu der Gruppe '+quote(host.text)+'.',
       quote(text)+' belongs to the group '+quote(host.text)+'.'),
     [r,member,host.ref],r.ARG1);
    host.node.children.push(node);
    anchors.push({node,ref:member,text,id:r.ARG1});
   }
   if(anchor&&group){
    const prep=rels.find(p=>p.name==='_von_p_sel_rel'&&p.ARG1===r.ARG1&&p.ARG2===r.ARG2);
    const text=prep?[sentencePart(prep),entity(group)].join(' '):entity(group);
    const tip=prep?L(quote(text)+' nennt die Gruppe, auf die sich '+quote(anchor.text)+' bezieht.',
     quote(text)+' identifies the group that '+quote(anchor.text)+' refers to.'):fraction?L(quote(text)+' nennt die Gesamtmenge, auf die sich der Prozentwert bezieht.',
     quote(text)+' identifies the whole to which the percentage applies.'):L('Auf welche Gruppe bezieht sich '+quote(anchor.text)+'? Der Genitiv '+quote(text)+' nennt diese Gruppe.',
     'Which group does '+quote(anchor.text)+' refer to? The genitive '+quote(text)+' identifies that group.');
    const node=item('extra',fraction?L('Anteil wovon?','Share of what?'):L('Aus welcher Gruppe?','Which group?'),text,tip,[r,group,anchor.ref,prep],r.ARG1);
    anchor.node.children.push(node);
    anchors.push({node,ref:group,text,id:r.ARG2});
   }
  }
  if(r.name==='poss_rel'){
   const anchor=anchorFor(r.ARG1,r),owner=at(r.ARG2);
   if(anchor&&owner){
    const det=rels.find(q=>q.pos==='q'&&q.ARG0===r.ARG1&&q.word);
    const text=owner.word?entity(owner):det?sentencePart(det):L('Bezug offen','Unresolved');
    const tip=owner.word?L(quote(text)+' gibt an, zu wem oder was '+quote(anchor.text)+' gehört.',
     quote(text)+' specifies who or what '+quote(anchor.text)+' belongs to.'):
     L('Das Besitzverhältnis ist markiert. Auf wen sich '+quote(text)+' bezieht, lässt diese Analyse offen.',
       'A possessive relation is present. This reading leaves the referent of '+quote(text)+' open.');
    anchor.node.children.push(item('extra',L('Wessen?','Whose?'),text,tip,[r,owner,anchor.ref,det],r.ARG1));
   }
  }
  if(r.pos==='a'&&!neg(r)&&!events.includes(r)&&r.word&&!followupScale.has(r)){
   const anchor=anchorFor(r.ARG1,r);
   if(anchor&&!((' '+anchor.text+' ').includes(' '+sentencePart(r)+' '))){
    if(attr(r.ARG1,'SF')==='surprise'&&['nun','mal'].includes(r.lemma)){
     const tip=r.lemma==='nun'?L('„Nun“ leitet hier eine Reaktion auf etwas Unerwartetes ein.',
       'Here “nun” introduces a reaction to something unexpected.'):
       L('„Mal“ verleiht dem Ausruf einen gesprächsnahen Ton.','“Mal” gives the exclamation a conversational tone.');
     anchor.node.children.push(item('extra',L('Gesprächspartikel','Discourse particle'),sentencePart(r),tip,[r,anchor.ref],r.ARG1));
     continue;
    }
    anchor.node.children.push(item('extra',L('Beschreibung','Description'),sentencePart(r),
     L(quote(sentencePart(r))+' beschreibt '+quote(anchor.text)+' näher.',
       quote(sentencePart(r))+' adds detail to '+quote(anchor.text)+'.'),[r,anchor.ref],r.ARG1));
   }
  }
  if(neg(r)){
   for(const {v,path} of resolve(r.ARG1)){
    const card=cards.find(c=>c.v===v);
    card.action.children.push(item('negative',L('Verneinung','Negation'),sentencePart(r)||L('nicht','not'),
    L('Die Verneinung bezieht sich auf den Teil mit '+quote(card.action.text)+'.',
      'The negation applies to the part containing '+quote(card.action.text)+'.'),[r,...path,card.v],r.ARG1));
   }
  }
  if(r.name==='subord_rel'){
   const card=cards.find(c=>c.v.ARG0===r.ARG1);
   const adverb=rels.find(x=>x.pos==='a'&&x.LBL===r.ARG2&&x.word&&!neg(x)&&!events.includes(x));
   if(card&&adverb)card.action.children.push(item('extra',L('Nähere Angabe','More detail'),sentencePart(adverb),
    L(quote(sentencePart(adverb))+' ergänzt '+quote(card.action.text)+'.',quote(sentencePart(adverb))+' adds detail to '+quote(card.action.text)+'.'),
    [card.v,r,adverb],r.ARG1));
  }
 }
 // Build explicit links between propositions. Syntax supplies quotations,
 // while each edge must be supported by the current reading's own relations.
 const cardOf=v=>cards.find(c=>c.v===v);
 function connect(parent,child,label,tip,proof,id){
  if(!child||child===parent)return;
  const link=item('link',label,parent?parent.action.text:label,tip,proof,id);
  link.to=parent;
  child.links.push(link);
  if(parent&&!child.parent&&child.v!==main)child.parent=parent;
  return link;
 }
 // An extraposed nominal complement is anchored by the noun index.
 // The nearest verb can be a light verb and need not select the clause.
 for(const r of rels.filter(x=>x.name==='elaboration_rel')){
  const card=cards.find(c=>c.v.ARG0===r.ARG1);
  const detail=card?.action.children.find(n=>n.proof.some(x=>x.ARG0===r.ARG2));
  if(!detail)continue;
  detail.proof.push(r);
  detail.tip=L('„Und zwar“ präzisiert die Aussage über '+quote(card.action.text)+'. ',
               '“Und zwar” specifies a detail about '+quote(card.action.text)+'. ')+detail.tip;
 }
 for(const r of rels.filter(x=>x.name==='dateline_rel'||x.name==='frame_topic_rel')){
  const subject=at(r.ARG2),card=cards.find(c=>c.v.ARG0===r.ARG1);
  if(!card||!subject)continue;
  const place=r.name==='dateline_rel',name=entity(subject);
  card.action.children.push(item('extra',place?L('Berichtsort','Dateline'):L('Thema','Topic'),name,
   place?L('Die Meldung kommt aus '+name+'. Das Geschehen kann anderswo stattfinden.',
           'The report is filed from '+name+'. The event can take place elsewhere.'):
         L('Der folgende Satz behandelt das Thema '+quote(name)+'.',
           'The following sentence is about '+quote(name)+'.'),
   [r,subject,card.v],r.ARG2));
 }
 for(const r of rels.filter(x=>x.name==='nominal_content_rel')){
  const noun=at(r.ARG1);
  if(!noun)continue;
  const parent=cards.find(c=>c.cols.some(n=>n.id===r.ARG1))||
    cards.find(c=>c.cols.some(n=>n.children.some(p=>p.proof.includes(noun))));
  const ref=entity(noun);
  for(const {v,path} of resolve(r.ARG2)){
   const child=cardOf(v);
   const link=connect(parent,child,L('Inhalt von','Content of'),
    L('Der Satz mit '+quote(eventName(v))+' erläutert, was mit '+quote(ref)+' gemeint ist.',
      'The clause containing '+quote(eventName(v))+' explains what '+quote(ref)+' refers to.'),
    [r,noun,...path,v],r.ARG2);
   if(link)link.text=ref;
  }
 }
 for(const card of cards){
  for(const node of card.cols){
   if(!node.targets)continue;
   const children=node.targets.map(cardOf).filter(Boolean);
   const modal=card.v.frame.startsWith('modal');
   for(const child of children){
    const clause=child.clause;
    const quoted=clause&&clause!==card.clause&&clause.label.startsWith('CP');
    if(quoted&&children.length===1){
    node.text=clean(clause.text);
    child.quoted=true;
   }
    const hint=modal?L('Das Modalverb '+quote(card.action.text)+' bestimmt, wie der Vorgang '+quote(child.action.text)+' zu verstehen ist.',
                       'The modal '+quote(card.action.text)+' qualifies the event '+quote(child.action.text)+'.'):node.tip;
    connect(card,child,node.linkLabel||(card.v.frame.startsWith('result-')?L('Ergebnis von','Result of'):modal?L('Gehört zum Modalverb','Depends on the modal'):L('Inhalt von','Content of')),hint,node.proof,node.id);
   }
   node.destinations=children;
  }
  const v=card.v;
  const noun=rels.find(n=>n.pos==='n'&&n.LBL===v.LBL&&n.ARG0!==v.ARG0);
  if(noun){
   const ref=entity(noun);
   const parent=cards.find(c=>c!==card&&c.cols.some(n=>n.id===noun.ARG0))||
     cards.find(c=>c!==card&&c.cols.some(n=>n.children.some(p=>p.proof.includes(noun))));
   const relative=card.clause?.label==='RC'||rels.some(r=>r.name==='topic_d_rel'&&r.ARG1===v.ARG0);
   const link=connect(parent,card,relative?L('Relativsatz zu','Relative clause about'):L('Beschreibung von','Description of'),
    L('Der Teil mit '+quote(eventName(v))+' beschreibt '+quote(ref)+' näher.',
      'The part containing '+quote(eventName(v))+' describes '+quote(ref)+'.'),[v,noun],v.LBL);
   link.text=ref;
  }
 }
 const connectors={
  weil:L('Grund','Reason'),da:L('Grund oder Zeitpunkt','Reason or time'),obwohl:L('Einräumung','Concession'),
  wenn:L('Bedingung oder Zeitpunkt','Condition or time'),falls:L('Bedingung','Condition'),
  damit:L('Zweck','Purpose'),um:L('Zweck','Purpose'),bevor:L('Zeitliche Abfolge','Sequence'),
  nachdem:L('Zeitliche Abfolge','Sequence'),während:L('Gleichzeitigkeit oder Gegensatz','Simultaneity or contrast'),
  als:L('Zeitpunkt oder Vergleich','Time or comparison'),sobald:L('Zeitpunkt','Time'),bis:L('Zeitliche Grenze','Time limit')
 };
 for(const r of rels){
  if(r===followup)continue;
  if(coord(r)){
   const left=resolve(r['L-INDEX']),right=resolve(r['R-INDEX']);
   if(!left.length||!right.length)continue;
   const other=left.at(-1).v,word=clean(r.word);
   const label=word?L('Verknüpft durch','Joined by')+' '+quote(word):L('Verknüpft mit','Connected to');
   const parallel=pairs.get(other);
   const tip=parallel?.copy&&parallel.members.length>2&&parallel.members.includes(right[0].v)?
    L('Das Verb '+quote(sentencePart(parallel.left))+' gilt für die ganze Reihe.',
      'The verb '+quote(sentencePart(parallel.left))+' applies to the entire list.'):
    parallel?.copy&&parallel.right===right[0].v?
    L('In beiden Teilen gilt das Verb '+quote(sentencePart(other))+'. Es steht nur einmal im Satz.',
      'Both parts use the verb '+quote(sentencePart(other))+'. It appears only once in the sentence.'):
    word?L(quote(word)+' verbindet die Teile mit '+quote(eventName(other))+' und '+quote(eventName(right[0].v))+'.',
    quote(word)+' connects the parts containing '+quote(eventName(other))+' and '+quote(eventName(right[0].v)) +'.'):
    L('ACE verbindet die beiden Teile ohne eigenes Bindewort.','ACE connects the two parts without an explicit conjunction.');
   connect(cardOf(other),cardOf(right[0].v),label,tip,[r,other,right[0].v],r['L-INDEX']);
  }
  if(r.name==='continuation_rel'){
   const fact=rels.find(f=>f.name==='clausal_antecedent_rel'&&f.ARG1===r.ARG1);
   const cause=fact&&rels.find(a=>a.name==='_grund_p_rel'&&a.ARG2===fact.ARG0);
   const label=cause?L('Folge','Consequence'):L('Bezug auf die ganze Aussage','About the whole statement');
   const tip=cause?L(quote(cause.word)+' leitet ein, was sich aus der ersten Aussage ergibt.',
                     quote(cause.word)+' introduces a consequence of the first statement.'):
    L('Der Zusatz bezieht sich auf den ganzen vorangehenden Satz.',
      'The additional clause refers to the entire preceding statement.');
   for(const {v:parent} of resolve(r.ARG1))for(const {v:child,path} of resolve(r.ARG2))
    connect(cardOf(parent),cardOf(child),label,tip,[r,fact,cause,parent,child,...path],r.ARG2);
  }
  if(r.name==='parenthesis_rel'||r.name==='title_rel'){
   const noun=rels.find(x=>x.ARG0===r.ARG1&&x.pos==='n');
   const parent=cards.find(c=>c.v.ARG0===r.ARG1||c.cols.some(n=>n.id===r.ARG1));
   const question=attr(r.ARG2,'SF')?.endsWith('ques');
   const label=r.name==='title_rel'?L('Titel von','Title of'):
    question?L('Eingeschobene Frage zu','Parenthetical question about'):L('Einschub zu','Aside about');
   for(const {v} of resolve(r.ARG2)){
    const link=connect(parent,cardOf(v),label,predicate(r.name),[r,v,...(noun?[noun]:[])],r.ARG2);
    if(link&&noun)link.text=entity(noun);
   }
  }
  if(r.pos!=='x'&&r.name!=='subord_rel')continue;
  const parents=resolve(r.ARG1),children=resolve(r.ARG2);
  for(const {v:father} of parents)for(const {v:child,path} of children){
   if(child===father)continue;
   const marker=sentencePart(r);
   const label=r.pos==='x'?(connectors[r.lemma]||L('Nebensatz','Subordinate clause'))+' · '+marker:
    L('Zusatz zu','Modifier of');
   const tip=r.pos==='x'?L(quote(marker)+' verbindet den Teil mit '+quote(eventName(child))+' mit dem Vorgang '+quote(eventName(father))+'.',
    quote(marker)+' connects the part containing '+quote(eventName(child))+' to the event '+quote(eventName(father))+'.'):
    L('ACE liest '+quote(eventName(child))+' hier als eigenen Zusatz zu '+quote(eventName(father))+'. Die beiden Wörter bilden in dieser Analyse keine gemeinsame Verbform.',
      'ACE treats '+quote(eventName(child))+' as a separate modifier of '+quote(eventName(father))+' here. In this reading they do not form a single verb.');
   const link=connect(cardOf(father),cardOf(child),label,tip,[r,father,...path,child],r.ARG2);
   if(link&&r.pos==='x')link.text=L('zu „'+eventName(father)+'“','for “'+eventName(father)+'”');
  }
 }
 // Show shared arguments in control constructions and coordinated clauses.
 for(const card of cards){
  for(const node of card.cols.filter(n=>n.kind==='person')){
   const other=cards.find(c=>c!==card&&c.cols.some(n=>n.kind==='person'&&n.id===node.id));
   if(!other)continue;
   node.tip+=L(' Dieselbe Person oder Sache ist auch bei '+quote(other.action.text)+' beteiligt.',
               ' The same participant is also involved in '+quote(other.action.text)+'.');
   node.proof.push(other.v);
  }
 }
 // Visit parents before dependents, retaining the reading's original IDs.
 const ordered=[],seen=new Set();
 function order(card){
  if(!card||seen.has(card))return;
  seen.add(card);
  card.number=ordered.push(card);
  for(const sub of cards)if(sub.parent===card)order(sub);
 }
 for(const c of cards)if(!c.parent)order(c);
 cards.forEach(order);
 cards.splice(0,cards.length,...ordered);
 const conjunction=rels.find(r=>coord(r)&&r.ARG0===index);
 const confirmation=tag&&item('question',L('Rückfrage','Tag question'),tag.word||tag.CARG,
  L('Die Rückfrage bittet um Bestätigung für die gesamte vorangehende Äußerung.',
    'The speaker asks for confirmation of the entire preceding statement.'),[tag,...roots.flatMap(x=>[...x.path,x.v])],tag.ARG1);
 const sf=attr(index,'SF');
 const forceKind=followup?'ques':conjunction?'coord':tag?'tag':['ques','prop','comm','surprise'].includes(sf)?sf:null;
 const force=forceKind?meaningBadgeLabel(forceKind):undefined;
 if(!cards.length){
  for(const r of rels){
   if(!r.word||r===tag||r.pos==='q'||r.name.endsWith('_d_rel'))continue;
   const text=r.pos==='n'?entity(r):sentencePart(r);
   if(text)item('person',L('Ausdruck','Expression'),text,predicate(r.name),[r],r.ARG0);
  }
 }
 // A second, exhaustive view also includes silent predicates, discourse
 // structure and quantifier restrictions. It does not depend on verb frames.
 const ledger=[];
 const heading=followup?L('Wonach wird in beiden Teilen gefragt?','What do the two questions ask about?'):
  meaningHeading(m,cards,items,tag,attr,questions);
 if(!withLedger)return {items,cards,force,forceKind,confirmation,ledger,heading};
 const titles={q:L('Bestimmung','Determiner'),v:L('Vorgang','Event'),n:L('Person oder Sache','Referent'),
  a:L('Eigenschaft oder Angabe','Property or modifier'),p:L('Bezug','Link'),x:L('Satzverbindung','Clause link')};
 const special={
  compound_rel:L('Wortbildung','Compound'),
  named_rel:L('Name','Name'),poss_rel:L('Zugehörigkeit','Possession'),fraction_of_rel:L('Anteil','Share'),member_of_rel:L('Mitglied einer Gruppe','Member of a group'),subord_rel:L('Unterordnung','Subordination'),
  topic_d_rel:L('Thema','Topic'),focus_d_rel:L('Hervorhebung','Focus'),
  'topic-or-focus_d_rel':L('Thema oder Hervorhebung','Topic or focus'),
  parg_d_rel:L('Beteiligte Rolle','Participant role'),abstr_nom_rel:L('Indirekter Bezug','Abstract referent'),
  person_rel:L('Person','Person'),place_rel:L('Ort','Place'),time_rel:L('Zeitpunkt','Time'),
  continuation_rel:L('Weiterführender Relativsatz','Continuative relative clause'),
  clausal_antecedent_rel:L('Vorausgehender Sachverhalt','Preceding situation'),
  subset_n_rel:L('Teilgruppe','Subset'),
  parenthesis_rel:L('Einschub','Aside'),title_rel:L('Titel','Title'),subtitle_rel:L('Untertitel','Subtitle'),
  serial_label_rel:L('Nummernangabe','Serial label'),
  topic_label_rel:L('Themenbezeichnung','Topic label'),
  'v1-parenthesis_rel':L('Begleitsatz','Reporting clause'),udef_communicat_rel:L('Quelle','Source'),
  mofy_rel:L('Monat','Month'),dofw_rel:L('Wochentag','Day of the week'),
  elaboration_rel:L('Präzisierung','Elaboration'),
  dateline_rel:L('Berichtsort','Dateline'),frame_topic_rel:L('Thema der Meldung','Report topic'),
  distance_rel:L('Strecke','Distance'),nominal_content_rel:L('Inhalt eines Nomens','Content of a noun'),
  appos_rel:L('Zusatz','Additional detail'),measure_degree_rel:L('Messwert','Measurement'),clock_time_rel:L('Uhrzeit','Time of day'),
  clock_time_hour_minute_rel:L('Uhrzeit','Time of day'),card_rel:L('Zahl','Number'),
  comp_rel:L('Vergleich','Comparison'),_als_p_sel_rel:L('Vergleichsmaßstab','Standard of comparison'),
  'q-tag':L('Rückfrage','Tag question')
 };
 const title=r=>recovered(r)?L('Mitverstandenes Verb','Understood verb'):silentHeads.has(r)?L('Adjektiv ohne Nomen','Adjective without a noun'):
  r.lemma==='pronoun'||r.lemma==='pron'?L('Pronomen','Pronoun'):
  r.lemma==='wh'?L('Fragewort','Question word'):coord(r)?L('Verknüpfung','Coordination'):neg(r)?L('Verneinung','Negation'):
  questions.has(r)?questions.get(r).title:
  special[r.name]||titles[r.pos]||L('Weitere Beziehung','Additional relation');
 const source=r=>r.word?sentencePart(r):r.CARG?.replace(/^"|"$/g,'')||title(r);
 const nominal=r=>r.pos==='n'||r.name==='named_rel'||r.name==='abstr_nom_rel';
 const refName=r=>amounts.get(r.ARG1)?.[1]===r?r.lemma:nominal(r)?entity(r):source(r);
 const reference=(id,skip)=>{
  const match=rels.filter(r=>r!==skip&&(r.LBL===(scope.get(id)||id)||r.ARG0===id));
  // A handle names a whole set of relations. Give priority to the main
  // predicate without discarding other members of the set from the evidence.
  const core=match.filter(r=>events.includes(r)||coord(r)||neg(r)||nominal(r));
  const refs=core.length?core:match;
  const text=[...new Set(refs.map(refName).filter(Boolean))].join(' · ');
  return {text:text||L('Offener Bezug','Unresolved reference'),refs:match};
 };
 for(const r of rels){
  const keys=r.args.map(([key])=>key.toUpperCase()).filter(k=>!['LBL','ARG0','CARG','RSTR','BODY','L-HNDL','R-HNDL'].includes(k));
  if(r.pos==='q')keys.unshift('ARG0');
  const links=keys.map(k=>reference(r[k],r));
  const proof=[r,...(silentHeads.get(r)||[]),...links.flatMap(x=>x.refs)];
  const literal=recovered(r)?eventName(r):r.word||r.CARG?source(r):'';
  const parts=[literal,...links.map(x=>x.text)].filter(Boolean);
  const text=parts.length?parts.join('  →  '):refName(r);
  const info=relations(r.name)||({
   v:L('Die Pfeile zeigen die Rollen des Verbs in der Reihenfolge der Analyse.','Arrows show verb roles in the order given by the analysis.'),
   q:L('Die Bestimmung grenzt ein, auf wen oder was sich der Ausdruck bezieht.','The determiner restricts the reference of this expression.'),
   n:L('Der Ausdruck bezeichnet eine Person oder Sache.','The expression refers to a person or thing.'),
   p:L('Die Präposition verbindet die genannten Teile.','The preposition connects the indicated parts.'),
   a:L('Die Angabe beschreibt den folgenden Bezug näher.','The modifier describes the following referent.'),
   x:L('Das Bindewort verbindet die angegebenen Satzteile.','The connective links these parts of the sentence.')
  })[r.pos]||(coord(r)?L('Die verbundenen Teile stehen hier nebeneinander.','The coordinated parts appear together here.'):
   L('ACE legt diese Verbindung fest. Ihre genauere Funktion ist hier offen.','ACE links these elements. Their more precise role is unspecified here.'));
  ledger.push(item('record',title(r),text,info,proof,r[keys[0]]||r.ARG0||r.LBL));
 }
 for(const [hole,label] of scope){
  const parent=rels.find(r=>r.args.some(([k,v])=>k!=='LBL'&&v===hole));
  const child=reference(label,parent);
  const quantifier=parent?.RSTR===hole;
  const context=parent?source(parent):L('Gesamtsatz','Whole sentence');
  const description=quantifier?L('Hier ist festgelegt, auf welche Gruppe sich die Bestimmung bezieht.',
      'This identifies the group restricted by the determiner.'):
    L('Der erste Teil umfasst den zweiten. Weitere Mengenangaben können dazwischenliegen.',
      'The first part takes scope over the second. Quantifiers may intervene.');
  ledger.push(item('scope',quantifier?L('Einschränkung','Restriction'):L('Reichweite','Scope'),
    context+'  →  '+child.text,description,[parent,...child.refs],hole));
 }
 return {items,cards,force,forceKind,confirmation,ledger,heading};

}

let semanticMode='simple';
const selectedMeaning=new WeakMap();
// Keep the artwork independent of language. Each path uses a 24-unit grid.
const meaningBadges={
 subj1:['Konjunktiv I','Subjunctive I','M4 5h16v12H9l-5 4zM10 8h4m-2 0v6m-2 0h4'],
 subj2:['Konjunktiv II','Subjunctive II','M4 5h16v12H9l-5 4zM8 8h8m-6 0v6m4-6v6m-6 0h8'],
 subjunctive:['Konjunktiv','Subjunctive','M4 5h16v12H9l-5 4zM8 11h8'],
 would:['würde-Form','würde construction','M3 7l4 10 5-10 5 10 4-10'],
 futureI:['Futur I','Future I','M21 5v5h-5m4.6 0A9 9 0 1 0 20 16M12 7v5l3 2'],
 ques:['Frage','Question','M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.9L3 21l1.3-4.5A9 9 0 1 1 21 11.5ZM9.4 8.9a2.7 2.7 0 1 1 4.1 2.3c-1 .6-1.5 1-1.5 2M12 16.3h.01'],
 prop:['Aussage','Statement','M7 3.5h10a4.5 4.5 0 0 1 4.5 4.5v6a4.5 4.5 0 0 1-4.5 4.5H9L4 22v-4.6A4.5 4.5 0 0 1 2.5 14V8A4.5 4.5 0 0 1 7 3.5ZM7.5 9h9m-9 4h6'],
 surprise:['Überraschung','Surprise','M10 3l2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3ZM19 2v6m-3-3h6m-2 11v5m-2.5-2.5h5'],
 comm:['Aufforderung','Command','M3 9l6-1 9-5v16l-9-5-6-1ZM6 14l2 7h4l-2-6M21 9v4'],
 tag:['Rückfrage','Tag question','M10 4 3 10l7 6v-4h3c4 0 6 2 8 7 0-8-3-12-10-12h-1Z'],
 coord:['Verknüpfung','Coordination','M9 15l6-6m-5.5-.5 3-3a4.6 4.6 0 1 1 6.5 6.5l-3 3m-1.5.5-3 3A4.6 4.6 0 1 1 5 12l3-3'],
 present:['Gegenwart','Present','M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6.5V12l4 2.5'],
 past:['Vergangenheit','Past','M3 5v5h5M3.4 10A9 9 0 1 1 4 16m8-9v5l-3 2'],
 future:['Zukunft','Future','M21 5v5h-5m4.6 0A9 9 0 1 0 20 16M12 7v5l3 2'],
 futurePerfect:['Futur II','Future perfect','M21 5v5h-5m4.6 0A9 9 0 1 0 20 16M8 12l3 3 5-6'],
 pastPerfect:['Plusquamperfekt','Past perfect','M4 5h16v16H4ZM8 3v5m8-5v5M4 10h16m-9 3-3 2.5 3 2.5m5-5-3 2.5 3 2.5'],
 perfect:['Perfekt','Perfect','M5 5.5h14a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2ZM7.5 3v5m9-5v5M8 14.5l2.8 2.8 5.5-5.5'],
 passive:['Passiv','Passive','M3 8h17l-4-4m5 12H4l4 4']
};
function meaningBadgeLabel(kind){
 const [de,en]=meaningBadges[kind];
 return L(de,en);
}
function meaningBadge(kind){
 return '<span class="meaning-badge" data-badge="'+kind+'">'+
   '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+
   '<path d="'+meaningBadges[kind][2]+'"/></svg>'+esc(meaningBadgeLabel(kind))+'</span>';
}
function meaningTitle({heading,forceKind,cards}){
 const badges=forceKind?[forceKind]:[];
 // For multiple clauses keep tense and voice next to their own predicate.
 if(cards.length===1)badges.push(...cards[0].features);
 return '<div class="meaning-title"><h2>'+esc(heading)+'</h2>'+
   (badges.length?'<div class="meaning-badges">'+badges.map(meaningBadge).join('')+'</div>':'')+'</div>';
}
function semanticButton(n){
 return '<button type="button" class="meaning-node '+n.kind+'" data-item="'+n.n+'" aria-pressed="false">'+
   '<small>'+esc(n.label)+'</small><strong lang="de">'+esc(n.text)+'</strong>'+
   (n.sense?'<span class="sense-gloss">'+esc(n.sense.gloss())+'</span>':'')+'</button>';
}
function meaningDiagram(map){
 const {cards,confirmation,ledger}=map;
 const branch=n=>semanticButton(n)+n.children.map(child=>
   '<div class="meaning-twig">'+branch(child)+'</div>').join('');
 const statements=cards.map(({cols,features,links,clause,number,parent,quoted})=>{
  const caption=cards.length>1?'<span class="meaning-part">'+L('Teil ','Part ')+number+'</span>'+
    features.map(meaningBadge).join(''):'';
  const context=links.map(n=>'<button class="meaning-context" data-item="'+n.n+'" aria-pressed="false">'+
    esc(n.label)+' <b>'+esc(n.text)+'</b>'+(n.to?L(' · Teil ',' · Part ')+n.to.number:'')+'</button>').join('');
  const phrase=clause&&clause!==parent?.clause&&!quoted?'<div class="meaning-quote" lang="de">'+esc(clause.text)+'</div>':'';
  return '<section class="meaning-frame" data-frame="'+number+'">'+
    (caption||context?'<div class="meaning-caption">'+caption+context+'</div>':'')+phrase+
    '<div class="meaning-chain" data-size="'+cols.length+'">'+cols.map(n=>
     '<div class="meaning-col">'+branch(n)+'</div>').join('')+'</div></section>';
 }).join('');
 const fallback=statements?'':map.items.filter(n=>n!==confirmation&&n.kind==='person').map(semanticButton).join('');
 const entries=ledger.map(n=>'<button class="meaning-entry" data-item="'+n.n+'" aria-pressed="false">'+
   '<span>'+esc(n.label)+'</span><strong>'+esc(n.text)+'</strong></button>').join('');
 return '<div class="meaning-map">'+(statements||(fallback?'<div class="meaning-terms">'+fallback+'</div>':''))+
    (confirmation?'<div class="meaning-tag">'+semanticButton(confirmation)+'</div>':'')+'</div>'+
   '<details class="meaning-ledger" '+(!statements&&!fallback&&!confirmation?'open':'')+'><summary>'+
    L('Alle Beziehungen und ihre Reichweite','All relations and their scope')+' · '+ledger.length+'</summary>'+
    '<p>'+L('Die Pfeile verbinden Ausdrücke mit ihren Bezügen. Auch Beziehungen ohne eigenes Wort stehen hier.',
     'Arrows link expressions to their referents. Relations without a word of their own are included.')+'</p>'+entries+'</details>';
}

function alternativeReading(selected,row){
 if(comparing)return;
 if(selected.slot){
  const origin=selected.proof[0];
  for(const [id,group] of groups){
   if(id===row.group)continue;
   const rank=group.members[0],m=meaningOf(rows[rank]);
   // A different predicate or a different occurrence is not a resolution.
   const v=m.rels.find(r=>r.name===origin.name&&r.a===origin.a&&r.b===origin.b);
   if(!v||!/^x/.test(v[selected.slot]))continue;
   const card=meaningMap(m,{withLedger:false}).cards.find(c=>c.v===v);
   const other=card?.cols.find(n=>n.kind==='person'&&n.id===v[selected.slot]&&n.proof[0].word);
   if(other)return {rank,other,text:L('Mit einer Lesart mit „'+other.text+'“ vergleichen','Compare a reading with “'+other.text+'”')};
  }
 }
 if(!selected.attachment)return;
 const {key,anchor}=selected.attachment;
 for(const [id,group] of groups){
  if(id===row.group)continue;
  const rank=group.members[0];
  const m=meaningOf(rows[rank]);
  const prep=m.rels.find(r=>[r.a,r.b,r.name].join('/')===key);
  if(!prep||m.rels.some(r=>r.ARG0===prep.ARG1&&r.a===anchor))continue;
  const other=meaningMap(m,{withLedger:false}).items.find(n=>n.attachment?.key===key&&n.attachment.anchor!==anchor);
  if(other)return {rank,other,text:L('Anderen Bezug vergleichen · „'+other.attachment.target+'“','Compare alternative link · “'+other.attachment.target+'”')};
 }
}

function meaningEvidence(node,m){
 const {proof,id}=node;
 const link=m.scope.get(id);
 const ids=[id,link].filter(Boolean);
 const connected=proof.filter(r=>r.args.some(([,v])=>ids.includes(v)));
 const hint=node.attachment?L('Bei „'+proof[0].word+'“ steht unter ARG1 dieselbe Kennung wie bei „'+node.attachment.target+'“ unter ARG0. So erkennt man den Bezug.',
   'ARG1 of “'+proof[0].word+'” matches ARG0 of “'+node.attachment.target+'”. The shared identifier shows the link.'):
  link?L('Die Bedingung „'+id+' qeq '+link+'“ verbindet die beiden Bedeutungsbereiche.',
  'The constraint “'+id+' qeq '+link+'” connects the two scopes.'):
  connected.length>1?L('Die markierte Kennung '+id+' zeigt, wo ACE denselben Bezug verwendet.',
   'The highlighted identifier '+id+' shows where ACE uses the same reference.'):
  L('Hier steht die zugrunde liegende Bedeutungsbeziehung aus ACE.','This is the underlying semantic relation from ACE.');
 return '<details class="meaning-evidence"><summary>'+L('Blick hinter die Kulissen','Behind the scenes')+'</summary>'+
  '<p>'+esc(hint)+'</p>'+proof.map(r=>meaningRelation(r,m,ids)).join('')+
  '<button class="meaning-link" data-proof>'+L('In der vollständigen MRS zeigen','Show in full MRS')+' →</button></details>';
}

function meaningRelation(r,m,ids=[]){
 const mood=subjunctiveFeatures(m.props.get(r.ARG0));
 return '<div class="rel"><span class="word" lang="de">'+esc(r.word||'–')+'</span><code tabindex="0" data-term="PRED">'+esc(r.name)+'</code>'+(mood.length?meaningBadge(mood[0]):'')+'<div class="args">'+
   r.args.map(([k,v])=>'<button class="arg'+(ids.includes(v)?' mark':'')+'" data-v="'+esc(v)+'" data-props="'+esc(m.props.get(v)||'')+'" data-term="'+esc(k)+'">'+esc(k+' '+v)+'</button>').join('')+'</div></div>';
}

// Compare only readings of the same occurrence, including the position
// of a separated particle. Keep the rest of the MRS fixed where possible.
const senseCache=new WeakMap();
function anchoredSenses(m){
 const found=[];
 for(const r of m.rels){
  const sense=senseGlosses.get(r.name);
  if(!sense||!r.word||r.estimated)continue;
  const particle=selectedParticle(m.rels,r);
  const key=[sense.lemma,r.pos,r.a,r.b,particle?.a,particle?.b].join('/');
  const form=[r,particle].filter(Boolean).map(x=>x.word.replace(/^[„«“(]+|[),.;:!?…“»]+$/gu,'')).join(' … ');
  found.push({key,form,sense,r});
 }
 return found;
}
function senseChoices(row,m,readings,options){
 const current=anchoredSenses(m).sort((a,b)=>a.r.a-b.r.a);
 if(!current.length||options.length<2)return [];
 // Light-weight per-sentence index. Avoid constructing every semantic
 // diagram or decoding feature structures merely to display the switch.
 if(!senseCache.has(readings)){
  const index=new Map(),sentence=m.chars.join('');
  for(const [rank,reading] of readings.entries()){
   const model=meaningCache.get(reading)||readMeaning(reading.mrs,sentence);
   for(const {key,sense,r} of anchoredSenses(model)){
    if(!index.has(key))index.set(key,new Map());
    index.get(key).set(rank,{sense,r});
   }
  }
  senseCache.set(readings,index);
 }
 const index=senseCache.get(readings),results=[];
 const mask=(reading,r)=>{
  const anchor='<'+r.a+':'+r.b+'>';
  const quoted='"'+r.name+'"'+anchor;
  return reading.mrs.replace(reading.mrs.includes(quoted)?quoted:r.name+anchor,'SENSE'+anchor);
 };
 for(const target of current){
  const candidates=index.get(target.key),variants=new Map();
  const context=mask(row,target.r);
  for(const rank of options){
   const candidate=candidates?.get(rank);
   if(!candidate)continue;
   const {sense,r}=candidate,selected=readings[rank]===row;
   const same=selected||context===mask(readings[rank],r);
   const previous=variants.get(sense);
   if(!previous||selected||(!previous.same&&same))variants.set(sense,{sense,rank,same,selected});
  }
  if(variants.size>1){
   const sameWord=current.filter(o=>o.sense.lemma===target.sense.lemma);
   const occurrence=sameWord.length>1?sameWord.indexOf(target)+1:null;
   results.push({...target,occurrence,variants:[...variants.values()]});
  }
 }
 return results;
}
function sensePanel(choices){
 return choices.map(({sense,form,occurrence,variants})=>{
  const counter=occurrence?L(' · '+occurrence+'. Vorkommen',' · Occurrence '+occurrence):'';
  const title=sense.lemma+counter+' · '+variants.length+L(' Wortbedeutungen',' word senses');
  return '<section class="word-senses" aria-label="'+esc(title)+'"><div class="sense-title">'+
    '<strong lang="de">'+esc(sense.lemma)+'</strong>'+esc(counter)+
    (form.toLowerCase()===sense.lemma.toLowerCase()?'':'<span lang="de">'+esc(form)+'</span>')+
    '<span>'+variants.length+L(' Wortbedeutungen',' word senses')+'</span></div>'+
    '<div class="sense-options">'+variants.map(({sense,rank,selected,same})=>
     '<button type="button" data-sense-rank="'+rank+'" aria-pressed="'+selected+'">'+
     '<span class="sense-check" aria-hidden="true">'+(selected?'✓':'→')+'</span>'+
     '<span><b>'+esc(sense.gloss())+'</b><small>'+(sense.source?'Wiktionary (DE)':L('z. B. ','e.g. ')+'<span lang="de">'+esc(sense.example)+'</span>')+'</small>'+
     (same?'':'<small>'+L('Auch die übrige Analyse kann wechseln.','Other parts of the analysis may change too.')+'</small>')+
     '</span></button>').join('')+'</div></section>';
 }).join('');
}
function senseItem(map,r){
 return map.items.find(n=>n.kind!=='record'&&n.kind!=='scope'&&
    (n.proof[0]===r||n.attachment&&n.proof[2]===r));
}

function showSemantics(area,row){
 const m=meaningOf(row),map=meaningMap(m),simple=semanticMode==='simple'&&map.items.length>0;
 area.classList.add('semantic-view');
 const count=groups.size;
 area.innerHTML='<div class="meaning-bar"><div class="meaning-modes">'+
  '<button data-display="simple" aria-pressed="'+simple+'" '+(!map.items.length?'disabled':'')+'>'+L('Einfach erklärt','Plain language')+'</button>'+
  '<button data-display="mrs" aria-pressed="'+!simple+'">'+L('MRS im Detail','MRS details')+'</button></div>'+
  '<span>'+L('MRS-Gruppe '+row.group+' von '+count,'MRS group '+row.group+' of '+count)+'</span></div>'+
  '<div class="meaning-body"></div>';
 const body=area.lastElementChild;
 const mode=next=>{
  const side=Array.from(document.querySelectorAll('.semantic-view')).indexOf(area);
  semanticMode=next;
  render();
  document.querySelectorAll('.meaning-modes [aria-pressed=true]')[side]?.focus({preventScroll:true});
 };
 for(const b of area.querySelectorAll('[data-display]'))b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='false')mode(b.dataset.display);
 };
 const choices=senseChoices(row,m,rows,availableRanks());
 let firstSense;
 for(const {r,sense} of choices){
  const node=senseItem(map,r);
  if(node){node.sense=sense;firstSense??=node}
 }
 const dictionary=[...new Set(m.rels.map(r=>senseGlosses.get(r.name)).filter(s=>s?.source))];
 const references=dictionary.map(s=>'<p lang="de"><a href="'+esc(s.source)+'" target="_blank" rel="noopener noreferrer">'+esc(s.lemma)+'</a> · '+esc(s.gloss())+'</p>').join('');
 const switcher=sensePanel(choices)+(references?'<details class="word-senses dictionary"><summary>'+
  L('Wörterbuch','Dictionary')+' · Wiktionary (DE)</summary>'+references+
  '<small>Wiktionary · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></small></details>':'');
 body.addEventListener('click',event=>{
  const button=event.target.closest('[data-sense-rank]');
  if(!button||button.getAttribute('aria-pressed')==='true')return;
  const side=Array.from(document.querySelectorAll('.semantic-view')).indexOf(area);
  const rank=+button.dataset.senseRank;
  const current=Array.from(body.querySelectorAll('.word-senses')).indexOf(button.closest('.word-senses'));
  const next=meaningOf(rows[rank]);
  const other=anchoredSenses(next).find(s=>s.key===choices[current].key);
  const item=other&&senseItem(meaningMap(next),other.r);
  if(item)selectedMeaning.set(rows[rank],item.n);
  choose(side,rank);
  document.querySelectorAll('.semantic-view')[side]?.querySelectorAll('.word-senses')[current]?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 });
 const saved=selectedMeaning.get(row);
 const first=map.items[saved]||firstSense||(map.cards.length>1&&map.cards[0].action)||map.confirmation||map.items.find(n=>n.kind==='negative')||
    map.items.find(n=>n.attachment)||map.cards[0]?.action||map.items[0];
 if(!simple){
  if(!map.items.length)body.innerHTML='<p>'+L('Für diese Lesart zeigt ACE nur die Detailansicht.','Only the detailed view is available for this reading.')+'</p>';
  body.insertAdjacentHTML('beforeend',switcher);
  const details=document.createElement('div');body.append(details);
  showRelations(details,row,m,saved!==undefined?first?.id:null);
  return;
 }
 body.innerHTML=meaningTitle(map)+switcher+
   meaningDiagram(map)+'<div class="meaning-note" aria-live="polite"></div>';
 const note=body.querySelector('.meaning-note');
 function select(node){
  const open=note.querySelector('details')?.open;
  const selected=body.querySelector('[data-item="'+node.n+'"]');
  const frame=selected.closest('.meaning-frame');
  if(selected.matches('.meaning-entry')){
   selected.closest('details').open=true;selected.after(note);
  }else if(frame&&map.cards.length>1){
   frame.append(note);
  }else body.querySelector('.meaning-map').after(note);
  const jumps=(node.destinations||(node.to?[node.to]:[])).map(c=>
   '<button class="meaning-link" data-jump="'+c.number+'">'+esc(L('Zu Teil ','Go to part ')+c.number+' · '+c.action.text)+' →</button>').join('');
  body.querySelectorAll('[data-item]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.item===node.n)));
  const alternate=alternativeReading(node,row);
  const title=node.attachment?L('Bezug zu „'+node.attachment.target+'“','Linked to “'+node.attachment.target+'”'):node.label+' · '+node.text;
  note.innerHTML='<div class="meaning-explain"><strong>'+esc(title)+'</strong><p>'+esc(node.tip)+'</p>'+
    (alternate?'<button class="meaning-link" data-alternate>'+esc(alternate.text)+' →</button>':'')+
    jumps+'</div>'+meaningEvidence(node,m);
  const details=note.querySelector('details');
  details.open=!!open;
  details.ontoggle=()=>{if(details.open&&details.getBoundingClientRect().bottom>area.getBoundingClientRect().bottom)details.scrollIntoView({block:'nearest'})};
  note.querySelector('[data-proof]').onclick=()=>{selectedMeaning.set(row,node.n);mode('mrs')};
  if(alternate)note.querySelector('[data-alternate]').onclick=()=>{
   selectedMeaning.set(row,node.n);selectedMeaning.set(rows[alternate.rank],alternate.other.n);
   comparing=true;choose(1,alternate.rank);
   document.querySelectorAll('.semantic-view [data-item][aria-pressed=true]').forEach(el=>el.scrollIntoView({block:'nearest'}));
  };
 }
 select(first);
 body.onclick=e=>{
  const jump=e.target.closest('[data-jump]');
  if(jump){
   const frame=body.querySelector('[data-frame="'+jump.dataset.jump+'"]');
   const action=frame.querySelector('.meaning-node.event');
   action.focus({preventScroll:true});action.click();frame.scrollIntoView({block:'start'});
   return;
  }
  const button=e.target.closest('[data-item]');
  if(button){
   selectedMeaning.set(row,+button.dataset.item);select(map.items[+button.dataset.item]);
   if(note.getBoundingClientRect().top>area.getBoundingClientRect().bottom-80)note.firstElementChild.scrollIntoView({block:'nearest'});
  }
  const arg=e.target.closest('.arg');
  if(arg)note.querySelectorAll('.arg').forEach(b=>b.classList.toggle('mark',b.dataset.v===arg.dataset.v));
 };
}

function showRelations(area,row,m,focus){
 const annotated=text=>esc(text).replace(/([\w-]+):\s+([\w+-]+)/g,
   '<span tabindex="0" data-term="$1" data-v="$2">$&</span>');
 area.innerHTML='<h3 tabindex="0" data-term="MRS">MRS '+row.group+' · '+m.rels.length+' Relationen</h3><div class="meta"></div>'+
  m.rels.map(r=>meaningRelation(r,m)).join('')+
  '<p class="meta" data-term="HCONS" tabindex="0">Skopusbedingungen</p><pre>'+esc(m.hcons||'–').replace(/h\d+ qeq h\d+/g,'<span tabindex="0" data-term="qeq">$&</span>')+'</pre>';
 let selected;
 function mark(id){
  selected=id;
  const ids=new Set([id,m.scope.get(id)].filter(Boolean));
  area.querySelectorAll('.arg').forEach(b=>b.classList.toggle('mark',ids.has(b.dataset.v)));
  area.querySelectorAll('.rel').forEach(b=>b.classList.toggle('hit',!!b.querySelector('.mark')));
  area.querySelectorAll('[data-term=qeq]').forEach(b=>b.classList.toggle('hit',b.textContent.split(' ').includes(id)));
  area.querySelector('.meta').innerHTML=id?esc(id)+' · '+annotated(m.props.get(id)||L('Alle Vorkommen markiert','All occurrences highlighted')):annotated(m.header);
  translateUI(area);
 }
 mark(focus);
 if(focus)area.querySelector('.rel.hit')?.scrollIntoView({block:'nearest'});
 area.onclick=e=>{if(e.target.matches('.arg'))mark(selected===e.target.dataset.v?null:e.target.dataset.v)};
}

// Bibliographic anchors belong to a single derivation. Use leaf identity,
// since a sentence may contain several occurrences of the same word.
const studies={
 commaBase:['Rat für deutsche Rechtschreibung (2024)','Amtliches Regelwerk · 2 Komma','https://grammis.ids-mannheim.de/rechtschreibung/6199','Abschnitt E'],
 commaSeries:['Rat für deutsche Rechtschreibung (2024)','Komma bei Reihungen','https://grammis.ids-mannheim.de/rechtschreibung/6201','§§ 70–71'],
 commaExtra:['Rat für deutsche Rechtschreibung (2024)','Komma bei Zusätzen','https://grammis.ids-mannheim.de/rechtschreibung/6202','§ 72'],
 commaClause:['Rat für deutsche Rechtschreibung (2024)','Komma bei Nebensätzen','https://grammis.ids-mannheim.de/rechtschreibung/6203','§ 73'],
 infinitive:['Martina Werner (2020)','Korpuslinguistische Perspektiven auf die sprachhistorische Entwicklung der nominalisierten Infinitive im Deutschen','https://doi.org/10.13092/lo.102.6829',''],
 omission:['Katrin Menzel (2016)','Understanding English-German Contrasts – A Corpus-based Comparative Analysis of Ellipses as Cohesive Devices','https://publikationen.sulb.uni-saarland.de/bitstream/20.500.11880/23719/1/Dissertation_Menzel.pdf#page=123','§ 5.1'],
 abstract:['Alexander Thiel (2017)','Artikel und Abstrakta','https://d-nb.info/1131275969/34',''],
 result:['Stefan Müller (2005)','Resultative constructions: Syntax, world knowledge, and collocational restrictions','https://doi.org/10.1075/sl.29.3.06mul','651–681'],
 discourse:['Volker Struckmeier (2014)','Ja doch wohl C? Modal Particles in German as C-related elements','https://doi.org/10.1111/stul.12019',''],
 pl:['Jochen Trommer (2021)','The subsegmental structure of German plural allomorphy','https://doi.org/10.1007/s11049-020-09479-7','601–656'],
 plurals:['Kate McCurdy et al. (2020)','Inflecting When There’s No Majority: Limitations of Encoder-Decoder Neural Networks as Cognitive Models for German Plurals','https://aclanthology.org/2020.acl-main.159.pdf',''],
 subj1:['Giorgio Antonioli (2019)','Present subjunctive in spoken German','https://doi.org/10.13135/2384-8987/3622',''],
 subj2:['Eva Csipak (2020)','A Realis Subjunctive in German','https://doi.org/10.1093/jos/ffz005','475–508'],
 aux:['Elke Diedrichsen (2002)','Zu einer semantischen Klassifikation der intransitiven haben- und sein-Verben im Deutschen','https://doi.org/10.18148/sub/2002.v6i0.817','37–52'],
 weil:['Roland Schäfer & Ulrike Sayatz (2016)','Punctuation and syntactic structure in obwohl and weil clauses in nonstandard written German','https://doi.org/10.1075/wll.19.2.04sch',''],
 wenn:['Susanne Günthner (2020)','Practices of clause-combining: From complex wenn-constructions to insubordinate (‘stand-alone’) conditionals in everyday spoken German','https://doi.org/10.1075/slsi.32.07gun','§ 7'],
 temporal:['Mariola Wierzbicka (2019)','(Zeit)Befindlichkeit und partieller Gleichlauf in der Sprache. Eine Untersuchung zum Deutschen','https://doi.org/10.36575/2353-2912/1(7)2019.227','227–239'],
 clause:['Stefan Müller (2005)','Zur Analyse der deutschen Satzstruktur','https://hpsg.hu-berlin.de/~stefan/PS/satz-lb.pdf#page=2','§ 1'],
 particle:['Stefan Müller (2002)','Syntax or morphology: German particle verbs revisited','https://hpsg.hu-berlin.de/~stefan/PS/syn-morph-part.pdf#page=1','§ 1'],
 judge:['Daniel Hole (2012)','German Free Datives and Knight Move Binding','https://www.ling.uni-stuttgart.de/institut/ilg/dokumente/Hole-Dateien/Hole2012b.pdf#page=2','(3)'],
 gap:['Ingo Reich (2009, final draft)','Ellipsis','https://nds.uni-saarland.de/papers/reich/ellipsis-hsk-semantik-reich09.pdf#page=11','(27–28)'],
 edge:['Berthold Crysmann (2003)','An Asymmetric Theory of Peripheral Sharing in HPSG: Conjunction Reduction and Coordination of Unlikes','https://web.stanford.edu/group/cslipublications/cslipublications/FG/2003/crysmann.pdf#page=10','§ 4.4'],
 sgf:['Tilman N. Höhle (1983)','Subjektlücken in Koordinationen','https://www.ling.uni-potsdam.de/~thiersch/Hoehle83.pdf#page=12','§ 3'],
 asymmetric:['Berthold Crysmann (2022)','Conjuncts-as-complements: A lexical approach to SGF coordination in German','https://proceedings.hpsg.xyz/article/view/900/1284#page=2','§ 1'],
 gg:["Stefan Müller & Walter Kasper (2000)","HPSG Analysis of German","https://hpsg.hu-berlin.de/~stefan/Pub/gergram.pdf","§ 2"],
 vp:["Berthold Crysmann (2003)","On the Efficient Implementation of German Verb Placement in HPSG","https://acl-bg.org/proceedings/2003/RANLP%202003.pdf#page=124","112–116"],
 ex:["Berthold Crysmann (2005)","Relative Clause Extraposition in German: An Efficient and Portable Implementation","https://doi.org/10.1007/s11168-005-1287-z","61–82"],
 rel:["Stefan Müller (1999)","An HPSG-Analysis for Free Relative Clauses in German","https://hpsg.hu-berlin.de/~stefan/PS/freeRel.pdf","53–105"],
 headed:["Silke Brandt, Holger Diessel & Michael Tomasello (2008)","The acquisition of German relative clauses: a case study","https://doi.org/10.1017/S0305000907008379","325–348"],
 pass:["Stefan Müller (2000)","Object-to-Subject Raising or Lexical Rule—An HPSG Analysis of the German Passive","https://hpsg.hu-berlin.de/~stefan/PS/konvens2000.pdf",""],
 state:["Claudia Maienborn (2007)","Das Zustandspassiv. Grammatische Einordnung – Bildungsbeschränkung – Interpretationsspielraum","https://doi.org/10.1515/ZGL.2007.005",""],
 sec:["Stefan Müller (2004)","An HPSG Analysis of German Depictive Secondary Predicates","https://hpsg.hu-berlin.de/~stefan/PS/fg2001.pdf",""],
 ctrl:["Stefan Müller (2002)","Complex Predicates: Verbal Complexes, Resultative Constructions, and Particle Verbs in German","https://hpsg.hu-berlin.de/~stefan/Pub/complex.pdf","§§ 2–6"],
 flip:["W. Detmar Meurers (2001)","To flip or not to flip: On the nature of irregularities in the German verbal complex","https://doi.org/10.21248/hpsg.2001.16",""],
 pvp:["Stefan Müller (1996)","Yet Another Paper about Partial Verb Phrase Fronting in German","https://aclanthology.org/C96-2135.pdf",""],
 gg2:["Stefan Müller (1995)","Scrambling in German – Extraction into the Mittelfeld","https://hpsg.hu-berlin.de/~stefan/PS/scrambling_print_version.pdf",""],
 dat:["Vera Lee-Schoenfeld (2018)","Passivization of German Double-Object Constructions: Theory and Usage","https://home.uchicago.edu/merchant/pubs/AReasonableWayToProceed.pdf#page=198","(2)"],
 tim:["Guido Seiler & Thilo Weber (2022)","Reichenbach meets underspecification: A novel approach to the perfect-past-cycle in German (and elsewhere)","https://doi.org/10.1075/jhl.20002.sei","108–166"],
 fut:["Tabea Elina Reiner (2015)","An emerging future infinitive in present day German?","https://epub.ub.uni-muenchen.de/128467/1/10.1515_opli-2015-0016.pdf","503–518"],
 modal:["Ralf Klabunde (2005)","When must Should Be Chosen","https://aclanthology.org/W05-1622.pdf",""],
 ques:["Horst Lohnstein (2013)","E- und W-Interrogativsätze","https://www.lohnstein.de/publications/Lohnstein%2C%20Horst%20%282013%29%20E-%20und%20W-Interrogativs%C3%A4tze.pdf",""],
 mode:["Horst Lohnstein (2025)","Satzmodus","https://www.lohnstein.de/publications/Lohnstein%2C%20Horst%20%282025b%29%20Satzmodus.pdf",""],
 imp:["Hardarik Blühdorn (2023)","Imperative und Aufforderungssätze im Deutschen","https://d-nb.info/1345676395/34","120–149"],
 qt:["Tatjana Scheffler (2015, DGfS)","Meaning variations in German tag questions","https://www.ling.uni-potsdam.de/~scheffler/papers/scheffler2015-dgfs-tag-questions.pdf",""],
 tag:["Ivan A. Sag & Joanna Nykiel (2011)","Remarks on sluicing","https://doi.org/10.21248/hpsg.2011.11",""],
 wn:["Adam Przepiórkowski et al. (2025)","Heterofunctional coordination in German","https://doi.org/10.1007/s10828-024-09159-5",""],
 coord:["Anne Abeillé & Rui P. Chaves (2024)","Coordination","https://doi.org/10.5281/zenodo.13645041","§ 16"],
 neg:["Michael Wiegand, Maximilian Wolf & Josef Ruppenhofer (2018)","Negation Modeling for German Polarity Classification","https://doi.org/10.1007/978-3-319-73706-5_9",""],
 scope:["Laura Kallmeyer & Maribel Romero (2006)","Quantifier Scope in German: An MCTAG Analysis","https://aclanthology.org/W06-1510.pdf",""],
 pron:["Peter Bosch, Tom Rozario & Yufan Zhao (2003)","Demonstrative Pronouns and Personal Pronouns: German der vs er","https://aclanthology.org/W03-2609/",""],
 pron2:["Derya Çokal & Klaus von Heusinger (2024)","German Demonstrative Pronouns in Contrast","https://aclanthology.org/2024.dnd-15.5.pdf","45–76"],
 reflex:["Manfred Bierwisch (2006)","German Reflexives as Proper and Improper Arguments","https://www.leibniz-zas.de/fileadmin/media/Dokumente/Personen/Bierwisch/10_Bierwisch_2006_German_Reflexives.pdf#page=7","§ 3"],
 es:["Sabine Mohr (2002, GGS)","German clause structure: evidence for Split-CP and its implications for es","https://www.ling.uni-stuttgart.de/institut/ifla/PDF_Upload/Sabine_Mohr/ggs_2002.pdf#page=6","§ 3.2"],
 pp:["Daniël de Kok et al. (2016)","Extracting a PP Attachment Data Set from a German Dependency Treebank Using Topological Fields","https://ceur-ws.org/Vol-1779/07dekok.pdf",""],
 adv:["Karin Pittner (2024)","Pronominal Adverbs in German: A Grammaticalization Account","https://doi.org/10.1017/S1470542723000090","1–31"],
 contr:["Florian Schwarz (2008, UPenn)","Two Types of Bridging with Two Types of Definites","https://florianschwarz.net/wp-content/uploads/2008/02/prepdefupenn.pdf#page=2","(2)"],
 prep:["Daniel Jach (2021)","Revisiting German two-way prepositions: Towards a usage-based account of case","https://doi.org/10.1515/zfs-2021-2029","95–133"],
 kiss:["Tibor Kiss (2011)","Bedingungen für den Wegfall eines Artikels: Distribution und Interpretation von Präposition-Nomen-Kombinationen","https://doi.org/10.1515/9783110262339.251","251–283"],
 np:["Antonio Machicao y Priemer & Stefan Müller (2021)","NPs in German: Locality, theta roles, possessives, and genitive arguments","https://doi.org/10.5334/gjgl.1128",""],
 adj:["Arnold M. Zwicky (1986)","German adjective agreement in GPSG","https://doi.org/10.1515/ling.1986.24.5.957","957–990"],
 comp:["Winfried Lechner (2001)","Reduced and Phrasal Comparatives","https://amor.cms.hu-berlin.de/~h2816i3x/Lehre/2004_HS_Graduierung/Lechner_2001_Comparatives.pdf","683–735"],
 bare:["Ljudmila Geist (2019)","Modifying role nouns","https://frames.phil.uni-duesseldorf.de/wp-content/uploads/2019/04/mocp-geist.pdf",""],
 compound:["Andrea Krott et al. (2007)","Analogical effects on linking elements in German compound words","https://doi.org/10.1080/01690960500343429","25–57"],
 phrase:["Fabienne Cap et al. (2015)","How to Account for Idiomatic German Support Verb Constructions in Statistical Machine Translation","https://aclanthology.org/W15-0903.pdf","19–28"],
 ld:["Werner Frey (2005)","Pragmatic properties of certain German and English left peripheral constructions","https://www.leibniz-zas.de/fileadmin/Archiv2019/mitarbeiter/frey/PragmProperties.pdf",""],
 drop:["Giuseppe Varaschin, Antonio Machicao y Priemer & Yanru Lu (2024)","Topic drop in German: Grammar and usage","https://doi.org/10.21248/hpsg.2024.12",""],
 direct:["Jürgen Pafel (2011)","Two Dogmas on Quotation","https://doi.org/10.1515/9783110240085.249",""],
 app:["Jens Philipp Lanwer (2017)","Metapragmatic appositions in German talk-in-interaction","https://doi.org/10.1515/gcla-2017-0002","17–32"],
 names:["Anna Druzhkina, Alexey Leontyev & Maria Stepanova (2016)","German NER with a Multilingual Rule Based Information Extraction System: Analysis and Issues","https://aclanthology.org/W16-2704.pdf","28–33"]
};
const studyTopics={
 tightGroup:['Kein Komma innerhalb der Wortgruppe','No comma within the phrase',['commaBase','commaSeries']],
 commaSeries:['Komma bei Reihungen','Commas in coordination',['commaSeries']],
 commaExtra:['Komma bei Zusätzen','Commas with supplements',['commaExtra']],
 commaClause:['Komma bei Nebensätzen','Commas with subordinate clauses',['commaClause']],
 nominalization:['Substantivierter Infinitiv','Nominalized infinitive',['infinitive']],
 omission:['Nominalellipse und Adjektiv','Nominal ellipsis and adjective',['omission']],
 abstract:['Artikelloses Abstraktum','Bare abstract noun',['abstract']],
 result:['Resultativkonstruktion','Resultative construction',['result','ctrl']],
 discourse:['Modalpartikel','Modal particle',['discourse']],
 plural:['Nominalplural','Noun plural',['pl','plurals']],
 subj1:['Konjunktiv I','Present subjunctive',['subj1']],
 subj2:['Konjunktiv II','Past subjunctive',['subj2']],
 past:['Präteritum','Preterite',['tim']],
 auxiliary:['Perfekthilfsverb sein','Perfect auxiliary sein',['aux','tim']],
 causal:['Nebensatz mit weil oder obwohl','Clause with weil or obwohl',['weil']],
 wenn:['Nebensatz mit wenn','Clause with wenn',['wenn','temporal']],
 temporal:['Temporalsatz mit als','Temporal clause with als',['temporal']],
 particle:['Abtrennbare Verbpartikel','Separable verb particle',['particle']],
 subjectGap:['Subjektlücke in der Koordination','Subject gap in coordination',['sgf','asymmetric']],
 gap:['Ellipse in der Koordination','Coordination ellipsis',['gap']],
 edge:['Gemeinsamer rechter Rand','Right-edge sharing',['edge','gap']],
 bracket:['Verbklammer','Verb bracket',['clause']],
 front:['Vorfeld im Verbzweitsatz','Prefield in a verb-second clause',['clause']],
 judge:['Beurteilerdativ','Dative of judgement',['judge']],
 v2:["Verb in der linken Satzklammer","Finite verb in the left bracket",["vp","clause"]],
 vf:["Finite Verbform im Verbendkomplex","Finite verb in a clause-final cluster",["clause","vp"]],
 verb:["Valenz im deutschen HPSG-Lexikon","Valency in the German HPSG lexicon",["gg"]],
 passive:["Passivbildung","Passivization",["pass","ctrl"]],
 state:["Zustandspassiv","Adjectival passive",["state","pass"]],
 recipient:["Rezipientenpassiv","Recipient passive",["dat","pass"]],
 perfect:["Perfektbildung","Perfect construction",["tim","ctrl"]],
 future:["Futur mit werden","Future with werden",["ctrl","fut"]],
 modal:["Modalverb im Verbkomplex","Modal verb in the verbal complex",["ctrl"]],
 must:["Modalität mit müssen","Modality with müssen",["modal","ctrl"]],
 cluster:["Verbalkomplex","Verb cluster",["ctrl","clause"]],
 flip:["Oberfeldumstellung","Auxiliary flip",["flip","ctrl"]],
 inf:["Infinitiv mit zu","Infinitive with zu",["ctrl"]],
 causative:["Kausativ mit lassen","Causative lassen",["ctrl"]],
 pvp:["Partielle Voranstellung einer Verbalphrase","Partial VP fronting",["pvp","clause"]],
 secondary:["Sekundärprädikation","Secondary predication",["sec","ctrl"]],
 order:["Abfolge der Ergänzungen","Complement order",["gg2"]],
 double:["Dativ- und Akkusativobjekt","Dative and accusative objects",["dat"]],
 rel:["Relativsatz","Relative clause",["headed"]],
 free:["Freier Relativsatz","Free relative clause",["rel"]],
 extra:["Ausgeklammerter Relativsatz","Extraposed relative clause",["ex"]],
 wh:["W-Frage","Constituent question",["ques","mode"]],
 yes:["Entscheidungsfrage","Polar question",["ques","mode"]],
 embedded:["Eingebettete Frage","Embedded question",["ques"]],
 imp:["Imperativ","Imperative",["imp","mode"]],
 tag:["Rückfrage am Satzende","Tag question",["qt"]],
 follow:["Elliptische W-Nachfrage","Elliptical follow-up question",["tag"]],
 mixed:["Koordinierte W-Phrasen","Coordinated wh-phrases",["wn","coord"]],
 coord:["Koordination","Coordination",["coord"]],
 neg:["Negation","Negation",["neg"]],
 quant:["Quantifikation und Skopus","Quantification and scope",["scope"]],
 personal:["Personalpronomen der dritten Person","Third-person personal pronoun",["pron"]],
 demo:["Demonstrativpronomen","Demonstrative pronoun",["pron","pron2"]],
 reflex:["Reflexivpronomen","Reflexive pronoun",["reflex"]],
 es:["Nichtreferenzielles es","Nonreferential es",["es"]],
 nounPP:["Präpositionalgruppe als Nomenmodifikator","Noun-attached PP",["pp"]],
 verbPP:["Präpositionalgruppe als Verbmodifikator","Verb-attached PP",["pp"]],
 adverb:["Pronominaladverb","Pronominal adverb",["adv"]],
 contraction:["Verschmelzung von Präposition und Artikel","Preposition–article contraction",["contr"]],
 prep:["Wechselpräposition und Kasus","Two-way preposition and case",["prep"]],
 pnc:["Artikellose Präposition-Nomen-Verbindung","Determinerless preposition–noun combination",["kiss"]],
 det:["Determination der Nominalgruppe","Determination in the noun phrase",["np","adj"]],
 gen:["Nachgestellter Genitiv","Postnominal genitive",["np"]],
 poss:["Vorangestellter Genitiv","Prenominal genitive",["np"]],
 possessive:["Possessivum","Possessive",["np"]],
 adjective:["Attributive Adjektivflexion","Attributive adjective inflection",["adj"]],
 compare:["Vergleich mit als","Comparative with als",["comp"]],
 role:["Artikelloses Prädikatsnomen","Bare predicate nominal",["bare"]],
 compound:["Nominalkomposition","Noun compounding",["compound"]],
 support:["Funktionsverbgefüge","Support verb construction",["phrase"]],
 left:["Linksversetzung","Left dislocation",["ld"]],
 drop:["Topic Drop","Topic drop",["drop"]],
 quote:["Zitat und direkte Rede","Quotation and direct speech",["direct"]],
 app:["Lockere Apposition","Loose apposition",["app"]],
 name:["Mehrteiliger Eigenname","Multiword proper name",["names"]]
};
// Exact rule identifiers are from GG's derivation, before tree folding.
// The second column selects a daughter, where marking the whole clause
// would also highlight material unrelated to the construction.
const studyRules=new Map([
 ['empty-noun-modifier-rule','omission'],['det-nbar','det',0],['np-to-det','poss'],['n-mod-gen-np','gen',1],['n-mod-gen-name','gen',1],
 ['wh-h','wh',0],['wh-np-h','wh',0],['int-clause','embedded',0],
 ['rel-clause','rel',0],['rel-clause-proj','free'],['h-rel-extraposed','extra',1],
 ['wh-followup','follow',1],['wh-series','mixed'],['wh-adv-pp','mixed'],['wh-pp-adv','mixed'],
 ['comparative-standard','compare'],['inf-zu','inf',0],['complex-ne','name'],
 ['fin-lrule','vf'],['v1-fin-lrule-no-rb','v2'],['v1-fin-lrule-rb','v2'],
 ['left-dislocation-rule','left',0],['rc-left-dislocation-rule','left',0],
 ['topic-drop-comp-rule','drop',0],['topic-drop-adj-rule','drop',0],
 ['pron-adv-lrule','adverb'],['rp-pron-adv-lrule','adverb'],
 ['prep-noun-to-noun-mod-lrule','nounPP',0],['pvp-lrule','pvp'],
 ['prd-secondary-predication-lrule','secondary'],['participle-secondary-predication-lrule','secondary'],
 ['complex-nn','compound'],['pos-es','es',0],['quoted-constituent','quote'],['quoted-sentence','quote'],
 ['direct-question','quote'],['direct-speech','quote'],['interrupted-report','quote']
].map(([rule,...spec])=>[rule,spec]));
const studyLexemes=new Map(Object.entries({
 'werden-pas-gen':'passive','sein-pas-gen':'state','haben-aux-gen':'perfect','sein-aux-gen':'auxiliary',
 'werden-aux-gen':'future','muessen-vmfin':'must','lassen-v':'causative',
 'laufen-result':'result','ja_padv-adv':'discourse','doch-scopal':'discourse',
 'weil-vl':'causal','obwohl':'causal','weil-v2':'causal','wenn':'wenn','als_subord':'temporal',
 'nicht-ptkneg':'neg','kein-d':'neg','ob-comp':'embedded','sich-pis':'reflex',
 'jed-d':'quant','all-d':'quant','jemand-qnp':'quant','niemand-flex-qnp':'quant',
 'niemand-qnp':'quant','nichts-qnp':'quant','etwas-qnp':'quant'
}));
function studyLexicalTopics(n){
 const r=n.rule,topics=[];
 const exact=studyLexemes.get(r);
 if(exact)topics.push(exact);
 if(n.label==='V'&&!exact&&!r.endsWith('-vmfin')&&!r.endsWith('-fvg'))topics.push('verb');
 if(!exact&&r.endsWith('-vmfin')&&!r.includes('-hv-'))topics.push('modal');
 if(/^(er|sie|ihn|ihm|ihnen|ihr)-pis($|-)/.test(r))topics.push('personal');
 if(/^(der|die|das|dies|den|dem)-np($|-)/.test(r))topics.push('demo');
 if(/-refl$/.test(r))topics.push('reflex');
 if(/-poss$/.test(r))topics.push('possessive');
 if(/^es-expl-/.test(r))topics.push('es');
 if(/-apprart($|-)/.test(r))topics.push('contraction');
 if(!/^(da|wo|hier)/iu.test(n.word)&&/^(an|auf|hinter|in|neben|ueber|unter|vor|zwischen)-(appr|apprart)(-|$)/.test(r))topics.push('prep');
 if(/-appr(-|$)/.test(r)&&/^(da|wo|hier)r?(an|auf|aus|bei|durch|für|gegen|hinter|in|mit|nach|über|um|unter|von|vor|zu|zwischen)[.!?,;:]*$/iu.test(n.word))topics.push('adverb');
 if(r.startsWith('inf-nom-'))topics.push('nominalization');
 if(/-pnc$/.test(r))topics.push('pnc');
 if(/-fvg$/.test(r))topics.push('support');
 return topics;
}

function studyAnchors(tree,{rels},links){
 const leaves=[],hits=new Map(),followups=new Set();
 function add(topic,parts,evidence,phrase){
  if(!parts.length)return;
  if(hits.get(parts[0])?.some(h=>h.topic===topic&&h.parts.length===parts.length&&h.parts.every((p,i)=>p===parts[i])))return;
  const hit={topic,parts,evidence,phrase};
  for(const n of parts){
   if(!hits.has(n))hits.set(n,[]);
   hits.get(n).push(hit);
  }
 }
 const partsOf=new Map();
 function collect(n,parent){
  const r=n.rule;
  if(n.word){
   leaves.push(n);partsOf.set(n,[n]);
   for(const topic of studyLexicalTopics(n))add(topic,[n],r);
   return [n];
  }
  const groups=n.children.map(c=>collect(c,n)),all=groups.flat();
  if(/^(?:degree-(viel|wenig)-det|.+-day-part|no-spr-relational-time-noun(?:-mod)?|cardinal-noun)$/.test(r))
   add('tightGroup',all,r);
  const spec=studyRules.get(r);
  if(spec&&!(r==='rel-clause'&&parent?.rule==='rel-clause-proj'))
   add(spec[0],spec.length===1?all:(groups[spec[1]]||[]),r);
  if(r==='filler-h'){
   add('front',groups[0],r);
   if(groups[1].some(w=>hits.get(w)?.some(h=>h.topic==='pvp'))&&/^VP/.test(n.children[0].label))
    add('pvp',groups[0],r+' · pvp-lrule');
  }
  if(r==='wh-followup')for(const word of groups[1])followups.add(word);
  if(/^q-tag-rule/.test(r))add('tag',groups.at(-1),r);
  if(/^lockere-apposition-/.test(r))add('app',groups.at(-1),r);
  if(/^reorder-/.test(r))add('order',all,r);
  if(/^h-vc-rule-/.test(r))add('flip',all,r);
  if(/^vcomp-h-/.test(r))add('cluster',all.filter(w=>w.label==='V'),r);
  if(/^pers-dat-passive/.test(r))add('recipient',all,r);
  if(/^(un)?pers-passiv-/.test(r))add('passive',all,r);
  if(/^nn-.*_infl_rule$/i.test(r))add('compound',all,r);
  if(/^ax-.*_infl_rule$/i.test(r)&&n.label==='AP-ATT')add('adjective',all,r);
  if(/-to-verb-mod-lrule$/.test(r)&&/prep|postp/.test(r))add('verbPP',groups[0],r);
  if(/^support-/.test(r))add('support',all,r);
  if(/^bare-/.test(r))add('abstract',all,r);
  if(/^nx-(dict-)?[a-z]+-p_/i.test(r))add('plural',all,r);
  if(/^vx-(pres|past)-.*conj/i.test(r))add(/^vx-pres/i.test(r)?'subj1':'subj2',all,r);
  else if(/^vx-past-/i.test(r))add('past',all,r);
  if(r==='coord'||r==='binary-coord'||r.startsWith('recursive-')){
   const join=groups[1]?.find(w=>/-kon($|-)/.test(w.rule));
   if(join)add('coord',[join],r);
  }
  if(r==='yes-no-question'||['imperative','imperative-3pl','v-fin-imperative','imp-filler-h','imp-object-h','imp-object-pl-h'].includes(r)){
   const finite=all.find(w=>hits.get(w)?.some(h=>h.topic==='v2'))||all.find(w=>w.label==='V');
   if(finite)add(r==='yes-no-question'?'yes':'imp',[finite],r);
  }
  if(r==='h-comp'||r==='comp-h'){
   const head=r==='h-comp'?0:1,dep=1-head,child=n.children[head];
   if(groups[head].length===1&&/^(sein|werd)-kopula-np$/.test(groups[head][0].rule)&&n.children[dep].rule==='empty-det-sg')
    add('role',groups[dep],r+' · '+groups[head][0].rule);
   if(child.rule===r){
    const cases=[n.children[dep].label,child.children[dep].label];
    if(cases.some(x=>/^NP-dat/.test(x))&&cases.some(x=>/^NP-acc/.test(x))){
      const headWords=partsOf.get(child.children[head]);
      const argumentsOnly=all.filter(w=>!headWords.includes(w)||w.label==='V');
      add('double',argumentsOnly,r+' · '+cases.join(' + '));
     }
   }
  }
  partsOf.set(n,all);
  return all;
 }
 collect(tree);
 // Link only punctuation actually present at the edge of this constituent.
 for(const [node,parts] of partsOf){
  if(node.word||!parts.length)continue;
  const r=node.rule;
  const boundary=(topic,left,right)=>{
   if(left?.word.endsWith(',')&&right)add(topic,[left,right],r);
  };
  if(/^(?:rel-clause|comp-s|free-rel|inf-clause|inf-zu)(?:-|$)/.test(r)){
   const start=leaves.indexOf(parts[0]);
   boundary('commaClause',leaves[start-1],parts[0]);
   boundary('commaClause',parts.at(-1),leaves[start+parts.length]);
  }
  const supplement=/^(?:lockere-apposition-|q-tag-rule|v1-parenthesis-nodash)/.test(r);
  if(supplement||/^(?:coord$|binary-coord$|recursive-.*coord|wh-series$)/.test(r)){
   const right=partsOf.get(node.children[1]);
   if(!right?.length)continue;
   boundary(supplement?'commaExtra':'commaSeries',partsOf.get(node.children[0]).at(-1),right[0]);
   if(supplement)boundary('commaExtra',right.at(-1),leaves[leaves.indexOf(right.at(-1))+1]);
  }
 }
 const kinds={particle:'particle',subjectGap:'subjectGap',bracket:'bracket',
  auxGap:'gap',perfectGap:'gap',verbGap:'gap',sharedVerb:'edge',sharedObject:'edge'};
 for(const link of links){
  const topic=kinds[link.kind];
  if(topic&&!(topic==='gap'&&followups.has(link.right)))
   add(topic,[link.left,link.right,link.before].filter(Boolean),link.evidence,link.pair);
 }
 function leaf(r){
  return r&&leaves.find(n=>{
   const m=n.span?.match(/^<(\d+):(\d+)>$/);
   return m&&r.a>=+m[1]&&r.b<=+m[2]&&r.b>r.a;
  });
 }
 for(const d of rels){
  if(!d.ARG2||!['_zu_a_rel','_allzu_a_rel','_genug_a_rel'].includes(d.name))continue;
  const judge=leaf(rels.find(r=>r.ARG0===d.ARG2&&(r.pos==='n'||['named_rel','pron_rel'].includes(r.name))));
  const degree=leaf(d),property=leaf(rels.find(r=>r.ARG0===d.ARG1&&r.pos==='a'));
  if(judge&&degree&&property)add('judge',leaves.filter(n=>[judge,degree,property].includes(n)),d.name+' · ARG2 = '+d.ARG2);
 }
 return {leaves,hits};
}
