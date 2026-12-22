## 2,112 MB of cache per layer become 72

A model that explores alternatives keeps a cache of keys and values for each branch. With 256 branches of 64 tokens after a prompt of 2,048, one copy per branch holds 540,672 tokens, and one shared copy holds 18,432. At 4,096 bytes per token and layer the calculated size is 2,112 MB against 72.

## 2.54 times faster at 256 branches, and level at 1

| Branches | A copy per branch | One shared copy | Ratio |
| --- | --- | --- | --- |
| 1 | 0.091 ms | 0.089 ms | 1.02x |
| 16 | 0.301 ms | 0.184 ms | 1.64x |
| 64 | 1.102 ms | 0.483 ms | 2.28x |
| 256 | 4.729 ms | 1.859 ms | 2.54x |

Both columns run the same Triton kernel, and in the second every branch reads the same prefix. I did not record which GPU ran this. Serving engines such as vLLM share prefixes too, and are not in the table.

## Branches point to shared blocks, freed by a reference count

Forking a branch adds one to the count of the blocks it shares, and dropping it subtracts one. The kernel follows each branch's list of blocks, expands the grouped heads, and computes the softmax in one pass.
