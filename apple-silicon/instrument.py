from pathlib import Path
import re, sys
d=Path(sys.argv[1])
def edit(name,fun,stmt):
 p=d/name
 s,n=re.subn(r'(?m)^([^/\n]*\b'+fun+r'\([^;\n]*\)\n\{)',lambda m:m[0]+'\n'+stmt,p.read_text())
 assert n in (1,2),(fun,n)
 p.write_text(s)
for i,(file,fun) in enumerate([('dag.h','slab_alloc'),('dag.h','dg_hop'),('dag.h','dereference_dg'),('unify.c','unify1'),('unify.c','copy_dg_with_comp_arcs_ss'),('dag.c','subsume_dg1')]):
 edit(file,fun,'extern unsigned long long counts[7]; counts[%d]++;'%i+(' counts[6]+=len;' if not i else ''))
p=d/'parse.c'
s=p.read_text().replace('int res = parse_line1(line);','''extern unsigned long long counts[7];
 memset(counts,0,sizeof(counts));
 int res = parse_line1(line);
 fprintf(stderr,"slab_calls=%llu hops=%llu deref=%llu unify1=%llu copy_ss=%llu subsumption=%llu slab_bytes=%llu\\n",counts[0],counts[1],counts[2],counts[3],counts[4],counts[5],counts[6]);''')
p.write_text('unsigned long long counts[7];\n'+s)
