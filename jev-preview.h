/* Local workers for speculative preview and disjoint full-search partitions.
 * Neither protocol is compiled into the ordinary ACE executable. */
#include <unistd.h>
#include <sys/socket.h>

static char *preview_lexicon(struct lattice *lex)
{
	const char *arg = getenv("ACE_PREVIEW_FD");
	if(!arg)return NULL;
	char *end;
	long fd = strtol(arg,&end,10);
	int type;
	socklen_t size = sizeof(type);
	int n = lex->nedges;
	if(*end || fd<3 || fd>65535 || getsockopt(fd,SOL_SOCKET,SO_TYPE,&type,&size) ||
			type!=SOCK_STREAM || n<1 || n>16000)exit(2);
	FILE *out = fdopen(dup(fd),"w");
	if(!out)exit(2);
	int partition = getenv("ACE_JEV_PARTITION") != NULL;
	if(partition)fprintf(out,"PART2 ");
	fprintf(out,"%d\n",n);
	for(int i=0;i<n;i++)
	{
		struct lattice_edge *le = lex->edges[i];
		struct edge *e = le->edge;
		fprintf(out,"%d\t%d\t%s",le->from->id,le->to->id,
			e->lex && e->lex->lextype ? e->lex->lextype->name : "?");
		while(e->rule && e->daughters && e->have>0)
		{
			fprintf(out,"\t%s",e->rule->name);
			e=e->daughters[0];
		}
		int start=-1, stop=-1;
		if(!e->rule && e->lex && e->lex->stemlen && e->daughters)
		{
			struct token **tokens=(struct token **)e->daughters;
			start=tokens[0]->cfrom;
			stop=tokens[e->lex->stemlen-1]->cto;
		}
		if(partition)
		{
			if(!e->lex || !e->lex->word || e->rule)exit(2);
			fprintf(out,"\t%s",e->lex->word);
		}
		fprintf(out,"\t%d\t%d\n",start,stop);
	}
	if(fclose(out))exit(2);
	// The first worker learns the final worker count only after lexical
	// analysis. Divide the shared budget before building any syntax edges.
	if(partition)
	{
		extern int max_chart_megabytes, max_unpack_megabytes;
		unsigned char workers;
		if(read(fd,&workers,1)!=1 || workers<1 || workers>3)exit(2);
		max_chart_megabytes /= workers;
		max_unpack_megabytes /= workers;
		if(slab_usage()/(1024*1024) >= max_chart_megabytes)exit(2);
	}
	char *mask=malloc(n+1);
	if(!mask)exit(2);
	int have=0;
	while(have<n)
	{
		ssize_t got=read(fd,mask+have,n-have);
		if(got<=0)exit(2);
		have+=got;
	}
	close(fd);
	mask[n]=0;
	if(strspn(mask,"01")!=n)exit(2);
	return mask;
}
