import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "torch-compile-bug",
  label: "One bug in PyTorch",
  title: "One bug in PyTorch",
  meta: "September 2026",
  summary: "A line of PyTorch that torch.compile got wrong, and the fix",
  brief:
    "This line moves every row of a tensor down by one. torch.compile, which makes PyTorch faster, got it wrong and raised no error. On one CPU thread every row became the first. On a GPU up to 2.2 percent of the numbers were wrong. Reported the bug and wrote the fix, now merged.",
  description:
    "torch.compile should make a PyTorch program faster and leave its results alone. This line moves every row of a tensor down by one, and it came out wrong with no error. On one CPU thread every row became a copy of the first. On a GPU up to 2.2 percent of the numbers were wrong, a different count at each run, and only in large tensors. Reported the bug in September 2026 and wrote the fix, now merged.",
  tools: ["PyTorch", "OpenAI Triton", "Python"],
  links: [
    { label: "Report", href: "https://github.com/pytorch/pytorch/issues/197829" },
    { label: "Fix", href: "https://github.com/pytorch/pytorch/pull/198010" },
  ],
}

export default facts
