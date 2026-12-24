import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "flash-reasoning",
  label: "Flash-Reasoning",
  title: "Flash-Reasoning",
  meta: "2026",
  summary: "One copy of a prompt in memory for all its continuations",
  brief:
    "A language model that explores 256 continuations of one prompt can keep 256 copies of it in memory. This Triton kernel reads one shared copy, and the cache goes from 540,672 tokens to 18,432. Green is the memory saved, drawn to scale.",
  description:
    "A language model that explores 256 continuations of one prompt, its branches, can keep 256 copies of the prompt in memory. This Triton kernel reads one shared copy, and the cache goes from 540,672 tokens to 18,432. The green area is the memory saved, drawn to scale.",
  tools: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
  links: [{ label: "Source", href: "https://github.com/alepot55/flash-reasoning" }],
}

export default facts
