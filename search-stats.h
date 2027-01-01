#ifndef ACE_SEARCH_STATS_H
#define ACE_SEARCH_STATS_H

/* Only the --profile build counts search operations. */
#ifdef TIM_IN
struct search_counts {
	unsigned long long index_fills, join_hits, packing_hits;
	unsigned long long path_rejects, unchanged_arcs, pairs_skipped;
};
extern struct search_counts search_counts;
#define COUNT_SEARCH(field, n) (search_counts.field += (n))
#else
#define COUNT_SEARCH(field, n) ((void)0)
#endif
#endif
