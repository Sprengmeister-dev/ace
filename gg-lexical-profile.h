/* GG only. Inspect surviving lexical signs before chart packing. Do not
 * output text or keep pointers to the per-sentence lattice. */
#include "conf.h"

static void gg_lexical_profile(struct lattice *lex)
{
    static struct path head, pred;
    static struct type *types[9];
    static char *names[] = {
        "noun-head", "verb-head", "fin-verb-head", "adj-head",
        "adv-head", "prep-head", "det-head", "particle-head", "basic-coord-head"
    };
    static const char codes[] = "NVFAWPDTK";
    if (!head.count) {
        head = string_to_path("SYNSEM LOC CAT HEAD");
        pred = string_to_path("SYNSEM LOC CONT KEY PRED");
        for (int j=0; codes[j]; j++) {
            types[j] = lookup_type(names[j]);
            if (!types[j]) {
                fprintf(stderr, "GG profile needs type %s\n", names[j]);
                exit(1);
            }
        }
    }
    for (int i=0; i<lex->nedges; i++) {
        struct edge *e = lex->edges[i]->edge;
        struct dg *h = dg_path(e->dg, head);
        struct dg *p = dg_path(e->dg, pred);
        /* The original lexical daughter holds the token offsets, while
         * inflected HEAD and PRED belong to the surviving mother. */
        while (e->rule && e->have && e->daughters) e = e->daughters[0];
        if (e->rule || !e->lex || !e->lex->stemlen || !e->daughters || !h) {
            fprintf(stderr, "@P\tskip\n");
            continue;
        }
        struct token **tokens = (struct token **)e->daughters;
        char tag[sizeof codes + 1];
        int n = 0;
        for (int j=0; codes[j]; j++)
            if (descendent_of(h->xtype->tnum, types[j])) tag[n++] = codes[j];
        if (p && !strcmp(p->xtype->name, "named_rel")) tag[n++] = 'R';
        if (!n) tag[n++] = '-';
        tag[n] = 0;
        fprintf(stderr, "@P\t%d\t%d\t%s\n", tokens[0]->cfrom,
                tokens[e->lex->stemlen-1]->cto, tag);
    }
}
