## Triton takes 6 to 8 times as long as CUDA

::figure automaton

This automaton is nondeterministic: it can be in more than one state at a time. Each language runs the same algorithm on an RTX 4070, and the results are checked against a CPU. By default Triton gives each program four warps (groups of 32 lanes, no relation to NVIDIA Warp), and here all four repeat the same work. On an A100 Triton takes 3.2 times as long as CUDA, and NVIDIA Warp 0.80 to 0.83. The artifact lists [what could still be wrong](https://github.com/alepot55/abstraction-regret/blob/main/docs/THREATS.md).

## Gluon, a lower-level language, takes 2.7 times as long

::figure quadrants

Gluon uses Triton's compiler, and lets the programmer control where numbers are stored. It ran on one warp and Triton on four, so not all of its lead over Triton is due to the language.

## With a deterministic automaton Triton is closer to CUDA

::figure early-exit

This automaton is in a single state at a time. When all three read the same bytes, on an A100, Warp and Triton are level: both take 1.2 to 1.5 times as long as CUDA. The paper reports a much larger gap. A later control run showed why: Triton read the whole input, while CUDA and Warp stopped at the first match.

## With a faster algorithm the gap stays near 7 times

::figure throughput

The faster algorithm visits only the states the automaton is in. On automata of up to 64 states CUDA reads 164 to 170 gigabits per second, and Triton on four warps 24 to 25. On one warp Triton runs 2.8 to 3.7 times faster than on four. Profiled with the GPU equally full, Triton issues an instruction in 9.9 percent of the cycles and CUDA in 41.

## My compiler pass gives each lane its own exit

::figure tile

In Triton a loop goes on until every lane is done, and at each turn it checks all 32. [The pass](https://github.com/alepot55/triton-perlane-retire) removes that check while Triton hands the program to LLVM, the compiler under it. It changes only loops with no barriers or atomic operations, in which a lane that is done stays done.

## At best the pass makes a kernel 3.7 times faster

A kernel is a program for the GPU. The pass's benchmark kernel, timed alone and without its launch, goes from 76.3 to 20.6 microseconds. It is faster because LLVM can then replace the whole loop with a formula. I proposed the pass in [issue 10773](https://github.com/triton-lang/triton/issues/10773) and [pull request 10774](https://github.com/triton-lang/triton/pull/10774). A reviewer preferred an extension, so it is a plugin.

## It began as a course project in 2025

::figure benchmarks

I worked on it with Francesco Poloni for the Advanced Computer Architectures course. Davide Conficconi and Filippo Del Nero, at NECST Laboratory, proposed and supervised it. The bars are from that phase, and show Triton's time divided by CUDA's: 10.2 in the median. Each side runs its best technique, so they also compare algorithms. I am the paper's only author.
