## Triton takes 7.1 times as long as CUDA, and Warp takes 0.85

The anchor is a nondeterministic automaton, simulated with one algorithm written in each language and checked against a CPU reference. The ratios are medians over five random automata per size, on an RTX 4070. The fourth language, Gluon, sits on Triton's stack with more control over memory, and it cannot express this kernel at all.

## The cost follows the paradigm, in both of the 2 workloads

| | You program a thread | You program a tile |
| --- | --- | --- |
| Low level | CUDA, 1x | Gluon, cannot express it |
| High level | Warp, 0.8 to 0.9x | Triton, 6 to 8x |

The nondeterministic automaton is bound by control flow, the deterministic one by memory. Triton pays on both. What it lacks is a scalar step inside a tile that depends on the data of one lane.

## A better algorithm leaves a gap of 10.1x to 26x

A worklist only visits the active states, and there the gap grows with the batch: 10.1x at 4,096 strings, 26x at 16,384. At the larger batch it splits into three factors: 3.7x from the default number of warps, 3.0x from packing one string per lane, and 2.4x that survives both. The surviving part is waiting: at equal occupancy the Triton kernel issues 9.9 percent of the time, CUDA 41.

## The pass returns 2.3 to 6.7x on divergent loops and nothing on the rest

Triton's loop condition is one bit for the whole tile. My pass works below that level, in the lowering from TritonGPU to LLVM, and gives each lane its own exit. The range comes from one synthetic loop under six distributions of work on an RTX 4070; an A100 gives 1.6 to 3.8x, and sparse matrix products and expert routing stay near 1.0x.

## Triton asked for it outside the tree, so it is a plugin for version 3.8

I opened a design discussion, [issue 10773](https://github.com/triton-lang/triton/issues/10773), and [pull request 10774](https://github.com/triton-lang/triton/pull/10774). A maintainer preferred an extension, and the pull request is closed. The pass now loads into a stock Triton.

## It began as a course project in 2025

I worked on it with Francesco Poloni for the Advanced Computer Architectures course. Davide Conficconi and Filippo Del Nero, at NECST Laboratory, proposed and supervised it. The 13 benchmarks above are from that phase, where each side runs its best technique, so they also compare algorithms. The paper that followed is mine alone, and I presented it as an oral talk.
