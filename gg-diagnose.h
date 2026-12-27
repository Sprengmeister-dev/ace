/* Included once by chart.c in the optional diagnostic binary.
 * Keep bounded observations, never references to temporary unification DAGs. */
#include "token.h"
extern int upath[1024], upathl;
extern struct type *ut1, *ut2;
extern char **fnames;

enum { GG_MAX = 96, GG_EVENTS = 32768, GG_SAMPLES = 3 };
struct gg_event {
    int i, j, k, count, used;
    const char *rules[GG_SAMPLES];
    char sample[GG_SAMPLES][420];
};
static struct gg_event events[GG_EVENTS];
static int gg_index[GG_MAX][GG_MAX][GG_MAX];
static int starts[GG_MAX], ends[GG_MAX], n_events, active, dropped, root_reports, unpack_reports;

static void boundary(int *slot, int pos)
{
    if (*slot == -1) *slot = pos;
    else if (*slot != pos) *slot = -2; /* ambiguous lattice offset */
}

void gg_start(struct lattice *lex)
{
    for (int n=0; n<n_events; n++) {
        struct gg_event *e = &events[n];
        gg_index[e->i][e->j][e->k] = 0;
    }
    n_events = dropped = root_reports = unpack_reports = 0;
    active = chart_size > 1 && chart_size <= GG_MAX;
    if (!active) return;
    for (int i=0; i<chart_size; i++) starts[i] = ends[i] = -1;
    for (int i=0; i<lex->nedges; i++) {
        struct edge *e = lex->edges[i]->edge;
        int a=e->from, b=e->to;
        while (e->rule && e->have && e->daughters) e=e->daughters[0];
        if (e->rule || !e->lex || !e->lex->stemlen || !e->daughters) continue;
        struct token **t = (struct token **)e->daughters;
        if (a>=0 && a<b && b<chart_size) {
            boundary(&starts[a], t[0]->cfrom);
            boundary(&ends[b], t[e->lex->stemlen-1]->cto);
        }
    }
}

static int gg_witness(char *buf, size_t capacity)
{
    if (!ut1 || !ut2 || upathl<1 || upathl>1024) return 0;
    char path[232] = "";
    size_t len=0;
    for (int x=0; x<upathl; x++) {
        int size=snprintf(path+len,sizeof(path)-len,"%s%s", x ? "." : "",fnames[upath[x]]);
        if (size<0 || size>=sizeof(path)-len) return 0;
        len+=size;
    }
    // Do not send literal text values through the line-based protocol.
    const char *t1=ut1->name, *t2=ut2->name;
    if (*t1==34) t1="<string>";
    if (*t2==34) t2="<string>";
    if (strpbrk(t1,"\r\n\t") || strpbrk(t2,"\r\n\t")) return 0;
    int size=snprintf(buf,capacity,"%s\t%s\t%s",path,t1,t2);
    return size>0 && (size_t)size<capacity;
}

/* Chart and unpacking can probe a root more than once. These are
 * witnesses of incompatibility, never counts of rejected readings. */
void gg_root_clash(const char *root)
{
    char witness[420];
    if (root_reports>=128 || !gg_witness(witness,sizeof(witness))) return;
    fprintf(stderr,"@R\t%s\t%s\n",root,witness);
    root_reports++;
}

void gg_unpack_clash(struct edge *e, int arg)
{
    char witness[420];
    if (unpack_reports>=128 || !e->rule || !gg_witness(witness,sizeof(witness))) return;
    fprintf(stderr,"@U\t%d\t%d\t%s\t%d\t%s\n",
            e->from,e->to,e->rule->name,arg,witness);
    unpack_reports++;
}

/* Last daughter only. Failures during filtering or unpacking do not
 * correspond to this event. Type order can change inside unify1. */
static void gg_clash(struct edge *a, struct edge *b, int arg)
{
    if (!active || !a->rule || a->need!=2 || a->have!=1 ||
        !ut1 || !ut2 || upathl<1 || upathl>1024) return;
    int i = a->rtl ? b->from : a->from, k = a->rtl ? a->to : b->to;
    int j = a->rtl ? b->to : b->from;
    if (i<0 || i>=j || j>=k || k>=chart_size) return;
    int *idx = &gg_index[i][j][k];
    if (!*idx) {
        if (n_events==GG_EVENTS) { dropped++; return; }
        *idx=++n_events;
        events[*idx-1]=(struct gg_event){.i=i,.j=j,.k=k};
    }
    struct gg_event *e=&events[*idx-1];
    e->count++;
    if (e->used==GG_SAMPLES) return;
    for (int n=0; n<e->used; n++) if (e->rules[n]==a->rule->name) return;
    char witness[420];
    if (!gg_witness(witness,sizeof(witness))) return;
    int size=snprintf(e->sample[e->used],sizeof(e->sample[0]),"%s\t%d\t%s",
                      a->rule->name,arg,witness);
    if (size>0 && size<sizeof(e->sample[0])) e->rules[e->used++]=a->rule->name;
}

void gg_report(void)
{
    if (!active) { fprintf(stderr,"@G\tX\t%d\n",chart_size); return; }
    active=0;
    static int path[4]={-1};
    if (path[0]<0) {
        path[0]=lookup_fname("SYNSEM"); path[1]=lookup_fname("LOC");
        path[2]=lookup_fname("CAT"); path[3]=lookup_fname("HEAD");
    }
    fprintf(stderr,"@G\tB\t%d\t%d\n",chart_size,dropped);
    for (int i=0; i<chart_size; i++) {
        fprintf(stderr,"@G\tV\t%d\t%d\t%d\n",i,starts[i],ends[i]);
        for (int k=i+1; k<chart_size; k++) {
            struct chart_cell *c=&cells[i*chart_size+k];
            const char *heads[64]; int used=0, total=0;
            for (int n=0; n<c->p_nedges; n++) {
                struct edge *e=c->p_edges[n];
                if (e->frozen) continue;
                total++;
                struct dg *d=e->dg;
                for (int l=0; d && l<4; l++) d=dg_hop(d,path[l]);
                const char *head=d && d->xtype ? d->xtype->name : "?";
                int l=0;
                while (l<used && heads[l]!=head) l++;
                if (l==used && used<64) heads[used++]=head;
            }
            if (!total) continue;
            fprintf(stderr,"@G\tP\t%d\t%d\t%d",i,k,total);
            for (int n=0;n<used;n++) fprintf(stderr,"\t%s",heads[n]);
            fputc('\n',stderr);
        }
    }
    for (int n=0;n<n_events;n++) {
        struct gg_event *e=&events[n];
        for (int r=0; r<e->used;r++)
            fprintf(stderr,"@G\tF\t%d\t%d\t%d\t%d\t%s\n",
                    e->i,e->j,e->k,e->count,e->sample[r]);
    }
}
