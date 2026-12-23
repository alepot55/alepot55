## 2,112 MB of cache per layer become 72

A language model keeps a cache of what it has read, and a model that explores alternatives keeps one for each branch. With 256 branches of 64 tokens after a prompt of 2,048, a copy per branch holds 540,672 tokens, and one shared copy holds 18,432. At 4,096 bytes per token and layer that is 2,112 MB against 72, by calculation.

## 2.54 times faster at 256 branches, and level at 1

::figure latency

Both bars are the same Triton kernel, and on the green one every branch reads the same copy of the prompt. I did not record which GPU ran this, and the bandwidths noted with the times match them only at 256 branches. Serving engines such as vLLM share prompts too, and I did not measure against them.

## Branches point to shared blocks, freed by a reference count

::figure refcount

Forking a branch adds one to the count of the blocks it shares, and dropping it subtracts one. When a block's count reaches zero, its memory is free again. The kernel follows each branch's list of blocks and computes the attention over them in one pass.
