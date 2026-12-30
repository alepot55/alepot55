## An automaton can be in more than one state

::figure automaton

An automaton reads a text one character at a time, and its state says how much of a pattern it has seen. This one is nondeterministic: it can be in two or more states at the same time. The paper runs the same algorithm in each language, and the kernels are checked against a CPU.

## By default Triton does the same work four times

::figure warps

Threads run in groups of 32, called warps (no relation to NVIDIA Warp). By default Triton gives each program four, and here all four repeat the same work. Gluon uses Triton's compiler and ran on one, so not all of its lead is due to the language. On an A100 Triton takes 3.2 times as long as CUDA, and NVIDIA Warp 0.80 to 0.83. The artifact lists [what could still be wrong](https://github.com/alepot55/abstraction-regret/blob/main/docs/THREATS.md).

## With a deterministic automaton Triton is closer to CUDA

::figure early-exit

This automaton is in a single state at a time. The paper has Triton at 5 to 13 times the time of CUDA, on an RTX 4070. A later control run showed the main reason: Triton read the whole text, while CUDA and Warp stopped at the first match. When all three read the same bytes, on an A100, Warp and Triton both take 1.2 to 1.5 times as long as CUDA.

## With a faster algorithm the gap stays near 7 times

::figure throughput

The faster algorithm visits only the states the automaton is in. CUDA and Triton both gain from it, so the distance between them stays. On one warp Triton runs 2.8 to 3.7 times faster than on four, which would leave it at about twice the time of CUDA. That run is not in the artifact.

## A compiler pass gives each thread its own exit

::figure tile

In Triton the threads of a warp go around a loop together until the last one is done, and at each turn all 32 are checked. [The pass](https://github.com/alepot55/triton-perlane-retire) removes that check, and each thread leaves when it is done. It first proves that a thread that is done changes nothing more. It handles all 8 test kernels, from sparse matrices to automata, and on a CPU they give the same results as before.

## At best the pass makes a kernel 3.7 times faster

::figure pass

A kernel is a program for the GPU, and this one is a best case: LLVM, the compiler under Triton, can then replace its whole loop with a formula. Counting the time to launch it, it is 2.3 to 2.9 times faster. Proposed the pass to Triton in [issue 10773](https://github.com/triton-lang/triton/issues/10773) and [pull request 10774](https://github.com/triton-lang/triton/pull/10774). A reviewer preferred an extension, so it is a plugin.

## It began as a course project in 2025

The course was Advanced Computer Architectures, at Politecnico di Milano. Davide Conficconi and Filippo Del Nero, at NECST Laboratory, proposed and supervised the project. Wrote the paper as its only author.
