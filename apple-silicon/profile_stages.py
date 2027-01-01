"""Instrument the disposable ACE source copy for --profile-stages.

Record exclusive wall time on the single parser thread. Each scope saves
the previous stage *by value*. A timeout can longjmp past nested scopes,
so each parse_line restores the top-level attribution on normal return.
"""
from pathlib import Path
import re
import sys

# A separate build avoids combining hot-path clocks with allocation probes.
STAGES = {
    'main.c': ['initialize_engine'],
    'dag.c': ['clear_slab', 'compare_graphs', 'packing_compare'],
    'preprocessor.c': ['preprocess_line'],
    'token.c': ['build_token_chart'],
    'lattice-mapping.c': ['apply_token_mapping', 'apply_lexical_filtering'],
    'lexical-parse.c': ['lexical_lookup_into_chart', 'lexical_parse_lattice',
                        'reduce_lexical_lattice'],
    'parse.c': ['parse_line', 'prepare_parse_chart', 'parse_process_edge',
                'parse_show_result'],
    'pack.c': ['pack_edge', 'compact_generalization_edges', 'block', 'record_packing'],
    'chart.c': ['unify_and_build1', 'recall_hyper', 'build_edge'],
    'qc.c': ['extract_qc'],
    'unify.c': ['unify_dg_tmp', 'preview_active', 'finalize_tmp'],
    'unpack.c': ['iterate_cell_root_hypotheses', 'instantiate_hypothesis'],
    'mrsdg.c': ['extract_mrs'],
}
# Charge time in an inner function to its own row. Also report the
# enclosing phase, e.g. unifications in chart construction vs unpacking.
PHASES = ['startup', 'input', 'lexicon', 'chart', 'packing', 'unpacking', 'output']
PHASE = {
    **{s: 'lexicon' for s in STAGES['lexical-parse.c']},
    'apply_lexical_filtering': 'lexicon', 'parse_line': 'input',
    'prepare_parse_chart': 'chart', 'parse_process_edge': 'chart',
    'pack_edge': 'packing', 'compact_generalization_edges': 'packing',
    'iterate_cell_root_hypotheses': 'unpacking', 'parse_show_result': 'output',
}

HEADER = r'''
#include <stdint.h>
#include <string.h>
#include <time.h>
struct stage_scope {
    int previous, previous_phase;
    int rule;
    uint64_t started;
};
struct stage_row { uint64_t ns, calls; };
#define RULE_COUNT 32768
extern struct stage_row rule_rows[RULE_COUNT];
extern char *rule_names[RULE_COUNT];
extern struct stage_row stage_rows[NPHASE][NSTAGE];
extern uint64_t stage_last;
extern int active_stage, active_phase;

static inline uint64_t stage_clock(void)
{
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return (uint64_t)t.tv_sec*1000000000 + t.tv_nsec;
}
static inline void stage_charge(void)
{
    uint64_t now = stage_clock();
    if(stage_last)stage_rows[active_phase][active_stage].ns += now-stage_last;
    stage_last = now;
}
static inline struct stage_scope enter_stage(int stage, int phase)
{
    struct stage_scope s = {active_stage, active_phase, -1, 0};
    stage_charge();
    active_stage = stage;
    if(phase>=0)active_phase = phase;
    stage_rows[active_phase][active_stage].calls++;
    return s;
}
static inline void leave_stage(struct stage_scope *s)
{
    stage_charge();
    if(s->rule>=0)rule_rows[s->rule].ns += stage_last - s->started;
    active_stage = s->previous;
    active_phase = s->previous_phase;
}
'''
REPORT = r'''
#include <stdio.h>
struct stage_row rule_rows[RULE_COUNT];
char *rule_names[RULE_COUNT];
struct stage_row stage_rows[NPHASE][NSTAGE];
uint64_t stage_last;
int active_stage, active_phase;
__attribute__((destructor)) static void report_stages(void)
{
    stage_charge();
    for(int k=0;k<RULE_COUNT;k++)if(rule_rows[k].calls)
        fprintf(stderr,"ACE_RULE\t%s\t%llu\t%llu\n",rule_names[k],
                (unsigned long long)rule_rows[k].calls,(unsigned long long)rule_rows[k].ns);
    for(int p=0;p<NPHASE;p++)for(int k=0;k<NSTAGE;k++)
    {
        struct stage_row r = stage_rows[p][k];
        if(r.ns || r.calls)
            fprintf(stderr,"ACE_STAGE\t%s\t%s\t%llu\t%llu\n",phase_names[p],stage_names[k],
                    (unsigned long long)r.calls,(unsigned long long)r.ns);
    }
}
'''


def instrument(root):
    names = ['other']
    for filename, functions in STAGES.items():
        path = root / filename
        text = path.read_text()
        for function in functions:
            phase = PHASES.index(PHASE[function]) if function in PHASE else -1
            # Only match a function definition, never a prototype or a call.
            pattern = rf'(?m)^(?:static\s+)?(?:int|void|struct\s+\w+)\s+\*?{function}\([^;{{}}]*?\)\s*\{{'
            declaration = ('\n    struct stage_scope scope __attribute__((cleanup(leave_stage)))'
                           f' = enter_stage({len(names)}, {phase});')
            if function == 'unify_and_build1':
                # Rule totals include descendants and overlap with stage totals.
                declaration += """
    if(a->rule && !a->rule->lexical && a->rule->rnum>=0) {
        scope.rule = a->rule->rnum;
        scope.started = stage_last;
        if(!rule_names[scope.rule])rule_names[scope.rule] = strdup(a->rule->name);
        rule_rows[scope.rule].calls++;
    }"""
            text, count = re.subn(pattern, lambda m: m[0]+declaration, text)
            if count != 1:
                raise ValueError((filename, function, count))
            names.append(function)
        # Leave the body of main uninstrumented. Include stdin reads and
        # housekeeping between sentences in the outermost "other" bucket.
        path.write_text('#include "stage-clock.h"\n' + text)
    (root / 'stage-clock.h').write_text(
        f'#define NPHASE {len(PHASES)}\n#define NSTAGE {len(names)}\n'+HEADER)
    with (root / 'main.c').open('a') as file:
        for key, items in [('phase', PHASES), ('stage', names)]:
            labels = ', '.join(f'"{v}"' for v in items)
            file.write(f'\nstatic const char *{key}_names[] = {{{labels}}};\n')
        file.write(REPORT)


if __name__ == '__main__':
    instrument(Path(sys.argv[1]))
