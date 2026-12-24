import { AS_OF } from "@/lib/patches"
import { day } from "@/lib/site"
import type { Facts } from "@/lib/types"

const year = AS_OF.slice(0, 4)

const facts: Facts = {
  kind: "projects",
  id: "upstream-compilers",
  label: "Compiler patches",
  title: "Compiler patches",
  meta: year === "2026" ? year : `2026 to ${year}`,
  summary: "Mostly bug fixes in MLIR, Triton and torch.compile",
  brief:
    "LLVM, Triton and PyTorch turn code into programs for processors and GPUs. sparsify and FlagGems are libraries that use Triton. The patches here are mostly bug fixes. Most of the bugs come from random test programs, from the interpreter ttsem or from reading the compiler. One line is one patch, from the day it was opened.",
  description:
    "LLVM, Triton and PyTorch turn code into programs for processors and GPUs. sparsify and FlagGems are libraries that use Triton. Most of the patches here add a test that fails without the fix. Most of the bugs come from random test programs, from the interpreter ttsem or from reading the compiler. One line is one patch, from the day it was opened to the day it landed or was closed.",
  tools: ["C++", "MLIR", "LLVM", "OpenAI Triton", "PyTorch", "Python"],
  links: [
    { label: "Merged in LLVM", href: "https://github.com/llvm/llvm-project/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged" },
    { label: "in Triton", href: "https://github.com/triton-lang/triton/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged" },
    { label: "in PyTorch", href: "https://github.com/pytorch/pytorch/commits/main/?author=alepot55" },
  ],
  values: { asOf: `${day(AS_OF)} ${year}` },
}

export default facts
