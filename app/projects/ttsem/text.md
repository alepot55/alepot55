## Writing past the end usually passes on a GPU

The kernel above adds two vectors in blocks of 256 numbers, and nothing stops the last block where the vectors end. On a GPU this usually passes, because memory is handed out in rounded sizes. Triton's own interpreter, `TRITON_INTERPRET=1`, runs the Python source with NumPy. On this test it corrupts memory and aborts without naming the cause. ttsem runs what the compiler produced and names the line.

## ttsem agrees with a GPU on 14,032 of 14,235 launches

::figure launches

A launch is one run of a kernel. These are all the launches of Triton's `test_core.py`, and the GPU is an RTX PRO 6000. Most of the 173 that differ come from the order in which threads update the same number. I used this file while writing ttsem, so the numbers measure how much of it ttsem covers. The recordings from the GPU are not published, and [the tolerance is](https://github.com/alepot55/ttsem/blob/main/docs/SEMANTICS.md).

## It finds the compiler step that broke a kernel

::figure passes

A compiler rewrites a program in steps, called passes. ttsem runs the program that each pass receives, and compares the result with what the GPU returned. In [Triton issue 11519](https://github.com/triton-lang/triton/issues/11519) the GPU ran the broken kernel, so a stage that disagrees with it is still correct. The first 23 disagree, and from `tritongpu-fuse-nested-loops` on they agree. The bug was [fixed in Triton](https://github.com/triton-lang/triton/pull/11521), and `python -m ttsem demo` replays it.

## It reports no races until the barriers are removed

::figure races

A race is when one thread uses memory that another is writing, and a barrier makes threads wait for each other. The 9,372 programs are compiled from the same tests. ttsem reports no race in them as they are. With every barrier taken out it reports a race in 1,435. It looks only at the memory that the threads of one program share. [The method and the counts](https://github.com/alepot55/ttsem/blob/main/docs/RESULTS.md) are in the repository.

## It also checks the Triton kernels `torch.compile` writes

::figure compiled

The programs in the figure write over their own tensors. The GPU gets 856 of them wrong, 855 only when the tensors are large. ttsem flags all 856 from a small or medium size, and 90 that the GPU got right at the sizes tried. I tuned the detector on these same families of programs. On programs drawn at random it caught 74 of 88, and flagged 50 that the GPU got right. The [first bug](/projects/torch-compile-bug/) has its own page, and the repository says [how ttsem reads these kernels](https://github.com/alepot55/ttsem/blob/main/docs/INDUCTOR.md).

## It installs with pip and needs no GPU

`pip install "ttsem[triton]"` is enough on Linux. The licence is MIT.
