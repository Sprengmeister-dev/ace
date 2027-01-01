"""ACE checks the same arena during chart construction and unpacking."""
ARENA_MIB = 1536
PREVIEW_MIB = 256
GUIDED_MIB = ARENA_MIB - PREVIEW_MIB


def options(mib=ARENA_MIB):
    return ['--max-chart-megabytes', str(mib), '--max-unpack-megabytes', str(mib)]
