## 2,112 MB of cache per layer become 72

A model that explores alternatives keeps a cache of keys and values for each branch. With 256 branches of 64 tokens after a prompt of 2,048, one copy per branch holds 540,672 tokens, and one shared copy holds 18,432. At 4,096 bytes per token and layer the calculated size is 2,112 MB against 72.

## 2.54 times faster at 256 branches, and level at 1

::figure latency

Both bars are the same Triton kernel, and on the green one every branch reads the same prefix. I did not record which GPU ran this. Serving engines such as vLLM share prefixes too, and I did not measure against them.

## Branches point to shared blocks, freed by a reference count

::figure refcount

Forking a branch adds one to the count of the blocks it shares, and dropping it subtracts one. The kernel follows each branch's list of blocks, expands the grouped heads, and computes the softmax in one pass.
