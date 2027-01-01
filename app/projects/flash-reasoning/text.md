## All branches share one copy of the prompt

A language model keeps a cache of what it has read. A model that explores alternatives keeps one for each branch, and each starts with the same prompt. Here the prompt is stored once, and a branch adds only its own tokens. On a GPU the 256 copies take 2,112 MB for each layer, and the shared cache 74 with its lists.

## It is faster than the published Triton kernel

::figure latency

Attention is the step in which the model reads the cache. [FastTree](https://github.com/PanZaifeng/FastTree-Artifact) is the other Triton kernel for shared prompts. Over six trees of branches, on an H100, an A100 and an A10, this one is 1.13 to 2.08 times as fast. FlashInfer is a CUDA library for engines such as vLLM, and with 16 branches or fewer it is as fast or faster on the H100.

## The GPU loads the prompt once for 32 branches

Attention compares the newest token of each branch with every token before it. One kernel takes up to 32 branches together, so it loads the prompt once for all of them. A second kernel finishes each branch with the tokens that it alone has.

## A count tells when memory is free again

::figure refcount

Each block of the cache has a count of the branches that use it. Forking a branch adds one to the count of the blocks it shares, and dropping it subtracts one. At zero the block is free again.
