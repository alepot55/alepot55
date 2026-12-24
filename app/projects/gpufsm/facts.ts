import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "gpufsm",
  label: "Automata on the GPU",
  title: "Automata on the GPU",
  meta: "2025 to 2026",
  summary: "The same automata in 4 GPU languages, a paper at IEEE HPEC 2026",
  brief:
    "Finite automata look for patterns in a text. The paper times the same ones in four GPU languages, on an RTX 4070. By default OpenAI's Triton repeats the work on four groups of threads, and takes 6 to 8 times as long as CUDA. A compiler pass written later lets each thread leave a loop on its own.",
  description:
    "A finite automaton looks for a whole list of patterns in a text at once. The paper times the same ones in four GPU languages. In CUDA and NVIDIA Warp the code is for one thread. In Gluon and OpenAI's Triton it is for a tile, a block of data that groups of 32 threads work through together. A compiler pass written after the paper lets each thread leave a loop on its own.",
  tools: ["OpenAI Triton", "CUDA", "NVIDIA Warp", "C++", "MLIR", "LLVM", "Python", "Nsight Compute"],
  links: [
    { label: "Paper on IEEE Xplore", href: "https://doi.org/10.1109/HPEC72120.2026.11802060" },
    { label: "Artifact", href: "https://github.com/alepot55/abstraction-regret" },
    { label: "Compiler pass", href: "https://github.com/alepot55/triton-perlane-retire" },
  ],
}

export default facts
