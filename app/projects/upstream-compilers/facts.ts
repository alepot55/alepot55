import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "upstream-compilers",
  label: "Compiler patches",
  title: "Compiler patches",
  meta: "2026",
  summary: "Mostly bug fixes in MLIR, Triton and torch.compile",
  brief:
    "LLVM, Triton and PyTorch turn code into programs for processors and GPUs. My patches are mostly bug fixes. Most of the bugs come from random test programs, from my interpreter ttsem or from an audit of the compiler. One line is one patch, from the day it was opened.",
  description:
    "LLVM, Triton and PyTorch turn code into programs for processors and GPUs. My patches are mostly bug fixes, and most add a test that fails without the fix. Most of the bugs come from random test programs, from my interpreter ttsem or from an audit of the compiler. Since June 2026, 21 patches have landed and 29 are open.",
  tools: ["C++", "MLIR", "LLVM", "OpenAI Triton", "PyTorch", "Python"],
  links: [
    { label: "Merged in LLVM", href: "https://github.com/llvm/llvm-project/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged" },
    { label: "in Triton", href: "https://github.com/triton-lang/triton/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged" },
    { label: "in PyTorch", href: "https://github.com/pytorch/pytorch/commits/main/?author=alepot55" },
  ],
}

export default facts
