import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "ttsem",
  label: "ttsem",
  title: "ttsem: test Triton kernels without a GPU",
  meta: "2026",
  summary: "Runs Triton kernels, programs for the GPU, on an ordinary CPU",
  brief:
    "ttsem runs a Triton kernel, a GPU program, on a CPU. It names the source line that touches memory outside a tensor, or memory another thread is writing. On Triton's core test file, which I developed it against, it agrees with an RTX PRO 6000 on 14,032 of 14,235 launches.",
  description:
    "ttsem runs a Triton kernel, a program for the GPU, on an ordinary CPU, one operation at a time. It names the source line that touches memory outside a tensor, or memory another thread is writing, and the step of the compiler that changed what a kernel computes. In the figure one line writes 24 numbers past the end of a vector. On Triton's core test file, which I developed it against, ttsem agrees with an RTX PRO 6000 on 14,032 of 14,235 launches.",
  tools: ["Python", "OpenAI Triton", "MLIR", "PyTorch", "NumPy"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/ttsem" },
    { label: "PyPI", href: "https://pypi.org/project/ttsem/" },
  ],
}

export default facts
