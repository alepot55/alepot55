## Writing past the end usually passes on a GPU

The kernel above adds two vectors in blocks of 256 numbers, and nothing stops the last block where the vectors end. On a GPU this usually passes, because memory is handed out in rounded sizes. Triton's own interpreter runs the Python source on a CPU: on this test it corrupts memory and aborts without naming the cause. ttsem runs what the compiler produced and names the line.

## ttsem agrees with a GPU on 14,032 of 14,235 launches

::figure launches

A launch is one run of a kernel. These are all the launches of Triton's `test_core.py`, and the GPU is an RTX PRO 6000. Most of the 173 that differ come from the order in which threads update the same number. ttsem was developed against this file, so the numbers measure how much of it ttsem covers. The recordings from the GPU are not published, and [the tolerance is](https://github.com/alepot55/ttsem/blob/main/docs/SEMANTICS.md).

## Of 593 kernels a GPU check accepted, 10 are faulty

::figure accepted

KernelGYM is used to train language models that write Triton kernels, and it checks each kernel on a GPU. Of the ones its public dataset marks as correct, 600 were drawn at random, and ttsem could judge 593. The criterion was written before judging. ttsem rejected 11, and one of those was its own mistake. The labels may be older than KernelGYM's current check. [The method](https://github.com/alepot55/ttsem/blob/main/docs/posts/ttsem-0.2.md) is in the repository.

## It also checks the Triton kernels `torch.compile` writes

::figure compiled

`torch.compile` makes a PyTorch program faster, and for a GPU it writes Triton. On programs drawn at random ttsem caught 74 of the 88 that the GPU gets wrong, and flagged 50 right ones by mistake. The other 856 are of the kinds it was tuned on. Of these, 855 fail only when the tensors are large, and ttsem flags them from a small or medium size. The [first bug](/projects/torch-compile-bug/) has its own page, and the repository says [how ttsem reads these kernels](https://github.com/alepot55/ttsem/blob/main/docs/INDUCTOR.md).

## It finds the compiler step that broke a kernel

::figure passes

A compiler rewrites a program in steps, called passes. ttsem runs the program that each pass receives, and compares the result with what the GPU returned. In [Triton issue 11519](https://github.com/triton-lang/triton/issues/11519) the GPU ran the broken kernel, so the stages that disagree with it are the ones still correct. The bug was [fixed in Triton](https://github.com/triton-lang/triton/pull/11521), and `python -m ttsem demo` replays it.
