## All branches share one copy of the prompt

A language model keeps a cache of what it has read. A model that explores alternatives keeps one for each branch. With 256 branches of 64 tokens after a prompt of 2,048, that is 2,112 MB per layer, and 72 with one shared copy. The sizes are calculated, at 4,096 bytes per token and layer.

## With 256 branches the shared copy is 2.54 times faster

::figure latency

Both bars are the same Triton kernel. With one branch the two are level. I did not record which GPU ran this. The bandwidths noted with the times match them only at 256 branches. Serving engines such as vLLM share prompts too, and I did not measure against them.

## A count tells when memory is free again

::figure refcount

Each block of the cache has a count of the branches that use it. Forking a branch adds one to the count of the blocks it shares, and dropping it subtracts one. At zero the block is free again. The kernel follows each branch's list of blocks and computes the attention, the step that reads the cache, in one pass.
