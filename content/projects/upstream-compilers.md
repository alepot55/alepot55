## Three of the seven LLVM patches: a crash, an unchecked read, a buffer overrun

| Patch | What was wrong |
| --- | --- |
| [`mem2reg` on an empty `alloca`](https://github.com/llvm/llvm-project/pull/216851) | Promotion never checked the size of the buffer, so `mlir-opt --mem2reg` crashed on legal input. |
| [`scf` loop unroller](https://github.com/llvm/llvm-project/pull/217392) | It read loop bounds without checking that they were constant. |
| [`vector.multi_reduction` verifier](https://github.com/llvm/llvm-project/pull/216854) | Dimensions out of range reached a function that wrote past the end of a small vector. |

## One Triton patch removes 60 of 2,016 barriers and saves no time

::figure barriers

Triton already emits a barrier at the end of a `warp_specialize`. The pass that places barriers did not count it, and could add a second one next to it. [The patch](https://github.com/triton-lang/triton/pull/11324) removes 60 from the generated code of 75 kernels. On a matrix product the running time moves by less than 0.4 percent either way, which is noise.

## One fold takes a kernel from 16,384 bytes of shared memory to 0

::figure fold

When a kernel splits a tensor it had just joined, Triton kept both halves even if one was dropped. If that one is a matrix product, [the fold](https://github.com/triton-lang/triton/pull/10766) removes it with all its shared memory, and 224 machine instructions become 72.

## Six of the seven PyTorch patches fix silent wrong answers from `torch.compile`

::figure in-place

`torch.compile` turns some copies into writes over the original. Three patches fix cases where the old values were still needed, one returns a changed input in the right place, and two are about dividing or negating the smallest integer. The first, [a scatter whose source is a view of its target](https://github.com/pytorch/pytorch/pull/198010), came out of the race detector in [ttsem](/projects/ttsem/).

## Three open patches add a uniformity analysis to MLIR

::figure uniformity

For every value it computes the widest group of threads that all see the same one: a subgroup, a workgroup, a cluster, or all of them. [220825](https://github.com/llvm/llvm-project/pull/220825) is the interface, [220740](https://github.com/llvm/llvm-project/pull/220740) the analysis, [220722](https://github.com/llvm/llvm-project/pull/220722) the hook it needs. They have been in review since September.

## Nine bugs that other people fixed from my reports, eight in Triton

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

## Why three of the eleven closed patches did not land

| Change | Why |
| --- | --- |
| Barrier on entry to `warp_specialize` | It changed no generated code. |
| Error path in `global_scratch_alloc` | Generated code cannot reach the check. |
| A separate exit per lane | [An extension](https://github.com/alepot55/triton-perlane-retire) now, as a maintainer asked. |

States as of 22 December 2026. PyTorch lands through a bot that closes the pull request, so there a landed patch looks closed; its commits are linked above.
