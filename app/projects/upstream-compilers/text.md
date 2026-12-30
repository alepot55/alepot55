## Three of the bugs fixed in LLVM

| Patch | What was wrong |
| --- | --- |
| [`mem2reg` on an empty `alloca`](https://github.com/llvm/llvm-project/pull/216851) | The step that moves variables from memory to registers crashed on a buffer of size zero. |
| [`scf` loop unroller](https://github.com/llvm/llvm-project/pull/217392) | It assumed that loop bounds were constant. |
| [`vector.multi_reduction` verifier](https://github.com/llvm/llvm-project/pull/216854) | Dimensions out of range led to a write past the end of a vector. |

## One Triton patch removes barriers and saves no time

::figure barriers

At a barrier, threads wait for each other. Triton already puts one at the end of a `warp_specialize`, where groups of threads do different jobs. The step that places barriers did not count it, and could add a second one, until [this patch](https://github.com/triton-lang/triton/pull/11324). On a matrix product the time moves by less than 0.4 percent, which is noise.

## Another removes a matrix product that is never used

::figure fold

A kernel is a program for the GPU. When a kernel splits a tensor it had just joined, Triton kept a half that nothing used. If that is a matrix product, [the patch](https://github.com/triton-lang/triton/pull/10766) removes it with all its shared memory.

## Six silent wrong answers fixed in `torch.compile`

| Patch | What was wrong |
| --- | --- |
| [Shifting rows](https://github.com/pytorch/pytorch/pull/198010) | Rows were written over rows still to be read: [the whole story](/projects/torch-compile-bug/). |
| [Two writes in a row](https://github.com/pytorch/pytorch/pull/198325) | The second read the tensor while changing it. |
| [`index_put_` with a mask](https://github.com/pytorch/pytorch/pull/198549) | Steps that needed the old values got the new ones. |
| [An input that is also a result](https://github.com/pytorch/pytorch/pull/198622) | Its values went into another input. |
| [Integer division on the GPU](https://github.com/pytorch/pytorch/pull/198598) | The smallest integer divided by a negative number had the wrong sign. |
| [`neg` and `abs` on the CPU](https://github.com/pytorch/pytorch/pull/198601) | The smallest integer overflowed, and a later `argmax` was wrong. |

## Reported these bugs, and other people fixed them

| Report | What went wrong | Fix |
| --- | --- | --- |
| [11328](https://github.com/triton-lang/triton/issues/11328) | A multicast copy lost its cluster barrier | [11411](https://github.com/triton-lang/triton/pull/11411) |
| [11404](https://github.com/triton-lang/triton/issues/11404) | A relaxed barrier counted as a full one | [11462](https://github.com/triton-lang/triton/pull/11462) |
| [11519](https://github.com/triton-lang/triton/issues/11519) | Fusing nested loops changed the result | [11521](https://github.com/triton-lang/triton/pull/11521) |
| [11544](https://github.com/triton-lang/triton/issues/11544) | Remainders were assumed divisible in every lane | [11546](https://github.com/triton-lang/triton/pull/11546) |
| [11612](https://github.com/triton-lang/triton/issues/11612) | The same fusion crashed the compiler | [11617](https://github.com/triton-lang/triton/pull/11617) |
| [11614](https://github.com/triton-lang/triton/issues/11614) | 32 lanes stored a partial sum to one address | [12045](https://github.com/triton-lang/triton/pull/12045) |
| [11747](https://github.com/triton-lang/triton/issues/11747) | The concurrency sanitizer aborted | [11973](https://github.com/triton-lang/triton/pull/11973) |
| [11860](https://github.com/triton-lang/triton/issues/11860) | A layout conversion crashed the partitioner | [11878](https://github.com/triton-lang/triton/pull/11878) |
| [PyTorch 198613](https://github.com/pytorch/pytorch/issues/198613) | C++ for a masked bool did not compile | [199560](https://github.com/pytorch/pytorch/pull/199560) |

## Why three of the closed patches did not land

| Change | Why |
| --- | --- |
| Barrier on entry to `warp_specialize` | It changed no generated code. |
| Error path in `global_scratch_alloc` | Generated code cannot reach the check. |
| A separate exit per lane | [An extension](https://github.com/alepot55/triton-perlane-retire) now: a reviewer preferred it. |

States as of {{asOf}}. PyTorch lands a patch through a bot that closes the pull request, so on GitHub it looks closed.
