/* cc -std=c11 -O2 tests/rule-closure.c -o build/test-closure && build/test-closure */
#include <stdio.h>
#include <string.h>
#include "../rule-closure.h"

enum { MAX_N = 135 };
static unsigned int state = 13;
static unsigned int draw(void)
{
	state = state * 1664525u + 1013904223u;
	return state >> 8;
}

/* Independent reference: start with direct arcs, then visit reachable
 * interior vertices with a queue. Reflexivity is supplied by the input. */
static void test(int n, int lexical, unsigned int density)
{
	char edges[MAX_N*MAX_N], got[MAX_N*MAX_N];
	enum path_role role[MAX_N];
	for(int i=0;i<n;i++)
	{
		role[i] = lexical ? draw()%3 : PATH_PIVOT;
		for(int j=0;j<n;j++)
			edges[i*n+j] = (!lexical && i==j) || (draw()%100 < density);
	}
	memcpy(got, edges, n*n);
	close_rule_paths(got, n, lexical ? role : NULL);
	for(int i=0;i<n;i++)
	{
		char seen[MAX_N] = {0};
		int queue[MAX_N], end = 0;
		if(role[i]!=PATH_EXCLUDED)
			for(int j=0;j<n;j++)
				if(edges[i*n+j] && role[j]!=PATH_EXCLUDED)
				{
					seen[j] = 1;
					queue[end++] = j;
				}
		for(int q=0;q<end;q++)
		{
			int k = queue[q];
			if(role[k]!=PATH_PIVOT)continue;
			for(int j=0;j<n;j++)
				if(edges[k*n+j] && role[j]!=PATH_EXCLUDED && !seen[j])
				{
					seen[j] = 1;
					queue[end++] = j;
				}
		}
		for(int j=0;j<n;j++)
			if(got[i*n+j] != (seen[j] || edges[i*n+j]))
			{
				fprintf(stderr, "n=%d lexical=%d row=%d column=%d\n", n, lexical, i, j);
				exit(1);
			}
	}
}

int main(void)
{
	for(int n=0;n<=MAX_N;n++)
		for(int mode=0;mode<=1;mode++)
			for(int i=0;i<=10;i++)test(n, mode, i*i);
	puts("2992 closure comparisons passed.");
	return 0;
}
