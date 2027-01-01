## An automaton can be in more than one state

::figure automaton

An automaton reads a text one character at a time, and its state says how much of a pattern it has seen. This one is nondeterministic: it can be in two or more states at the same time. The paper runs the same algorithm in each language, and the kernels are checked against a CPU.

## By default Triton does the same work four times

::figure warps

Threads run in groups of 32, called warps (no relation to NVIDIA Warp). By default Triton gives each program four, and here all four repeat the same work. Gluon uses Triton's compiler and ran on one. The artifact lists [what could still be wrong](https://github.com/alepot55/abstraction-regret/blob/main/docs/THREATS.md).

## A text for each thread cuts the gap

::figure rewritten

In CUDA each thread reads its own text. In the paper's Triton kernel, written the natural way, 128 threads read the same one. Later wrote a kernel that gives each thread a text, with the same algorithm: on an NVIDIA L4 it takes 1.9 times as long as CUDA, and 1.5 with the compiler pass below.

## With a deterministic automaton Triton is closer to CUDA

::figure early-exit

This automaton is in a single state at a time. The paper has Triton at 5 to 13 times the time of CUDA, on an RTX 4070. A later run showed the main reason: Triton read the whole text, while CUDA and Warp stopped at the first match.

## With a faster algorithm the gap stays near 7 times

::figure throughput

The faster algorithm visits only the states the automaton is in. CUDA and Triton both gain from it, so the distance between them stays. Written later with a text for each thread, it takes 2.4 to 4.1 times as long as CUDA, on an L4 and an A100.

## A compiler pass gives each thread its own exit

::figure tile

In Triton the threads of a warp go around a loop together until the last one is done, and at each turn all 32 are checked. [The pass](https://github.com/alepot55/triton-perlane-retire) removes that check, and each thread leaves when it is done. It first proves that a thread that is done changes nothing more.

## With the pass most kernels run close to CUDA

::figure pass

A kernel is a program for the GPU. The pass handles all 8 test kernels and makes them up to 2.7 times faster on these two GPUs, and the sum 3.7 times on an RTX 4070. On the A100 the automaton gets slower. Proposed the pass to Triton in [pull request 10774](https://github.com/triton-lang/triton/pull/10774). A reviewer preferred an extension, so it is a plugin.

## It began as a course project in 2025

The course was Advanced Computer Architectures, at Politecnico di Milano. Davide Conficconi and Filippo Del Nero, at NECST Laboratory, proposed and supervised the project. Wrote the paper as its only author.
