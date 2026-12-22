## Three of the seven LLVM patches: a crash, an unchecked read, a buffer overrun

| Patch | What was wrong |
| --- | --- |
| `mem2reg` on an empty `alloca` | Promotion never checked the size of the buffer, so `mlir-opt --mem2reg` crashed on legal input. |
| `scf` loop unroller | It read loop bounds without checking that they were constant. |
| `vector.multi_reduction` verifier | Dimensions out of range reached a function that wrote past the end of a small vector. |

## One Triton patch removes 60 of 2,016 barriers, and no time

Triton inserted a barrier after every `warp_specialize`, next to a synchronisation the hardware already does. Over 75 kernels the patch removes 60 `bar.sync` instructions out of 2,016. The running time moves between 0.38 percent faster and 0.25 slower over seven configurations, which is noise, and the pull request says so.

## One fold takes a kernel from 16,384 bytes of shared memory to 0

When a kernel splits a tensor it had just joined and drops one half, Triton kept both. On a kernel whose dropped half is a matrix product, [the fold](https://github.com/triton-lang/triton/pull/10766) removes the product, all of its shared memory, and two thirds of the machine code: 224 instructions become 72.

## Seven PyTorch patches: 5 about writing in place, 2 about the smallest integer

`torch.compile` turns some copies into writes over the original, and has to prove that nobody still needs the old values. Three patches fix cases where somebody did, such as a scatter whose source is a view of its target. The first of these came out of the race detector in [ttsem](/projects/ttsem/).

## Nine more bugs were fixed by other people

Eight in Triton and one in PyTorch. I sent the smallest program that shows the bug, and a maintainer wrote the fix.

## Eleven closed without landing

| Change | Why |
| --- | --- |
| Barrier on entry to `warp_specialize` | A twin of the patch above. I had measured that it changed no generated code. |
| 8-bit loads through block pointers | Block pointers are being removed. |
| Error path in `global_scratch_alloc` | A maintainer closed it: the check cannot be reached from generated code. |
| A separate exit per lane | Asked for as an extension, and shipped as one. |

## Every state on this page was read from GitHub on 22 December 2026
