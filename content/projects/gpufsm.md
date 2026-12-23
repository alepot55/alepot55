## Triton takes 6 to 8 times as long as CUDA, and NVIDIA Warp 0.85 to 0.9

::figure automaton

This automaton can be in more than one state at a time (nondeterministic). Every language runs one algorithm on an RTX 4070, checked against a CPU. On an A100 the ratio is 3.2 for Triton and 0.80 to 0.83 for Warp. Triton gives each program 4 warps by default (a warp is a group of 32 lanes, no relation to NVIDIA Warp), and here all four repeat the same work. The artifact lists [what could still be wrong](https://github.com/alepot55/abstraction-regret/blob/main/docs/THREATS.md).

## On 1 group of 32 lanes Gluon takes 2.7 times as long as CUDA, Triton on its default 4 takes 6 to 8

::figure quadrants

Gluon is a second language on Triton's compiler, with control over where numbers are stored. It ran on one warp, so not all of its lead is due to the language.

## With a deterministic automaton, Warp and Triton take 1.2 to 1.5 times as long as CUDA

::figure early-exit

This one is in a single state at a time. The paper reports a much larger gap, and a later control run showed why: Triton read the whole input, while CUDA and Warp stopped at the first match. Reading the same bytes, on an A100, Warp and Triton are level.

## With a faster algorithm the gap stays near 7 times, and on one warp Triton runs 2.8 to 3.7 times faster

::figure throughput

A worklist visits only the states the automaton is in. On automata of up to 64 states CUDA reads 164 to 170 gigabits per second, Gluon on one warp 51 and Triton on four 24 to 25. Profiled with the GPU equally full, Triton issues an instruction in 9.9 percent of the cycles and CUDA in 41.

## The pass gives each of the 32 lanes its own way out of a loop

::figure tile

In Triton a loop goes on until every lane is done, and at each turn all 32 are asked. [The pass](https://github.com/alepot55/triton-perlane-retire) removes that question while Triton hands the kernel to LLVM. It changes a loop only if it has no barriers or atomic operations, and a lane that is done stays done.

## In its best case the pass makes a kernel 3.7 times faster

Timed alone, without its launch, the kernel of its benchmark goes from 76.3 to 20.6 microseconds, because LLVM can then replace the whole loop with a formula. I proposed it in [issue 10773](https://github.com/triton-lang/triton/issues/10773) and [pull request 10774](https://github.com/triton-lang/triton/pull/10774). A reviewer preferred an extension, so it is a plugin.

## It began as a course project in 2025

::figure benchmarks

I worked on it with Francesco Poloni for the Advanced Computer Architectures course. Davide Conficconi and Filippo Del Nero, at NECST Laboratory, proposed and supervised it. The bars, from that phase, are Triton's time over CUDA's: 10.2 in the median. Each side runs its best technique, so they also compare algorithms. I am the paper's only author, and gave the oral talk.
