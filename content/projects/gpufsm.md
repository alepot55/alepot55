## Triton takes 6 to 8 times as long as CUDA, and Warp 0.85 to 0.9

::figure automaton

The workload is a nondeterministic automaton, with one algorithm in every language. Each version has to agree with a CPU reference before it is timed on an RTX 4070. On an A100 the ratio is 3.2x for Triton and 0.80 to 0.83 for Warp. Triton gives each program 4 warps by default, and here all four repeat the work of one string. Only the worklist below is timed with one. The artifact lists [what could still be wrong](https://github.com/alepot55/abstraction-regret/blob/main/docs/THREATS.md).

## Going lower inside the tile recovers 2.6x and leaves 2.7x

::figure quadrants

Gluon sits on Triton's compiler stack and adds control over memory and layout. Here both languages that program a tile are slower than CUDA, and Warp is not.

## A deterministic automaton costs both Python languages 1.2 to 1.5x

::figure early-exit

The paper reports a much larger gap here. A later control run showed that the Triton kernel read the whole input, while CUDA and Warp stopped at the first match. With every kernel reading the same bytes, on an A100, Warp and Triton are level, and both trail CUDA by 1.2 to 1.5x.

## With a faster algorithm the gap stays near 7x, and one warp recovers 2.8 to 3.7x

::figure throughput

A worklist visits only the active states. On automata of up to 64 states CUDA reaches 164 to 170 gigabits per second, Gluon 51 and Triton 24 to 25. With one warp instead of the default four, the Triton kernel runs 2.8 to 3.7 times faster. Profiled later at equal occupancy, the Triton kernel issues an instruction in 9.9 percent of the cycles and CUDA in 41.

## The pass makes a divergent loop 2.5 to 4.2x faster

::figure tile

Triton's loop condition is one bit for the whole tile, and every iteration pays a reduction across the warp to compute it. [The pass](https://github.com/alepot55/triton-perlane-retire) runs during the lowering to LLVM. Once a verifier has shown that the result cannot change, it gives each lane its own exit and deletes the reduction, and the loop issues 39 times fewer instructions. On sparse matrix products and mixture-of-experts routing, where memory sets the pace, it gains 1.25x at most. I have not published a measurement on the automaton itself.

## The pass is a plugin for Triton 3.8, outside the tree

I opened a design discussion, [issue 10773](https://github.com/triton-lang/triton/issues/10773), and [pull request 10774](https://github.com/triton-lang/triton/pull/10774). A maintainer preferred an extension, and the pull request is closed.

## It began as a course project in 2025

::figure benchmarks

I worked on it with Francesco Poloni for the Advanced Computer Architectures course. Davide Conficconi and Filippo Del Nero, at NECST Laboratory, proposed and supervised it. The 13 benchmarks are from that phase. The bars are Triton's time over CUDA's, with a median of 10.2x. Each side runs its best technique, so they also compare algorithms. I am the paper's only author, and gave the oral talk.
