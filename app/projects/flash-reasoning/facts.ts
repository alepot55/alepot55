import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "flash-reasoning",
  label: "Flash-Reasoning",
  title: "Flash-Reasoning",
  meta: "2026",
  summary: "Reads one copy of a prompt for all its continuations",
  brief:
    "A language model that explores 256 continuations of one prompt can keep 256 copies of it in memory. These Triton kernels read one shared copy. The cache goes from 540,672 tokens to 18,432, and a step takes 79 microseconds on an H100, against 93 for FastTree, the published Triton kernel. Green is the memory saved, to scale.",
  description:
    "A language model that explores 256 continuations of one prompt, its branches, can keep 256 copies of the prompt in memory. These Triton kernels read one shared copy. The cache goes from 540,672 tokens to 18,432, and an attention step takes 79 microseconds on an H100, against 93 for FastTree, the published Triton kernel. The green area is the memory saved, drawn to scale.",
  tools: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
  links: [{ label: "Source", href: "https://github.com/alepot55/flash-reasoning" }],
}

export default facts
