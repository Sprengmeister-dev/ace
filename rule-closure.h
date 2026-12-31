#ifndef ACE_RULE_CLOSURE_H
#define ACE_RULE_CLOSURE_H

#include <stdint.h>
#include <stdlib.h>

/* A spelling-changing lexical rule may be an endpoint of a chain,
 * but only non-spelling-changing lexical rules can be internal.
 * For the left/right edge filters all rules are eligible pivots. */
enum path_role { PATH_EXCLUDED, PATH_ENDPOINT, PATH_PIVOT };

/* Warshall's recurrence on word-sized sets. Preserve the direct entries
 * outside the induced graph. The caller supplies any reflexive edges. */
static void close_rule_paths(char *table, size_t n, const enum path_role *role)
{
	if(!n)return;
	const size_t width = (n+63)/64;
	uint64_t *bits = calloc(n, width * sizeof(*bits));
	if(!bits)abort();
	for(size_t i=0;i<n;i++)
	{
		if(role && role[i]==PATH_EXCLUDED)continue;
		for(size_t j=0;j<n;j++)
			if(table[i*n+j] && (!role || role[j]!=PATH_EXCLUDED))
				bits[i*width+j/64] |= UINT64_C(1) << (j%64);
	}
	for(size_t k=0;k<n;k++)
	{
		if(role && role[k]!=PATH_PIVOT)continue;
		const uint64_t *via = bits + k*width;
		const uint64_t mask = UINT64_C(1) << (k%64);
		for(size_t i=0;i<n;i++)
		{
			uint64_t *row = bits + i*width;
			if(i==k || !(row[k/64] & mask))continue;
			for(size_t w=0;w<width;w++)row[w] |= via[w];
		}
	}
	for(size_t i=0;i<n;i++)
		for(size_t j=0;j<n;j++)
			if((bits[i*width+j/64] >> (j%64)) & 1)table[i*n+j] = 1;
	free(bits);
}
#endif
