## All branches share one copy of the prompt

A language model keeps a cache of what it has read. A model that explores alternatives keeps one for each branch, and each starts with the same prompt. Here the prompt is stored once, and a branch adds only its own tokens. The sizes in the figure are calculated, at 4,096 bytes per token and layer.

## The same kernel, with and without sharing

::figure latency

With one branch the two are level, and with 256 the shared copy is 2.54 times faster. The GPU that ran this was not recorded, and there is no log. The times below 256 branches are less certain, because the memory speeds noted beside them do not agree with them. Serving engines such as vLLM share prompts too, and this kernel was not compared with them.

## A count tells when memory is free again

::figure refcount

Each block of the cache has a count of the branches that use it. Forking a branch adds one to the count of the blocks it shares, and dropping it subtracts one. At zero the block is free again. The kernel follows each branch's list of blocks and computes the attention, the step that reads the cache, in one pass.
