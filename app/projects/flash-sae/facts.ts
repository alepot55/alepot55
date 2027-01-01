import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "flash-sae",
  label: "Flash-SAE",
  title: "Flash-SAE",
  meta: "2026",
  summary: "Faster training of a tool for studying what language models compute",
  brief:
    "A sparse autoencoder describes each token of a language model with 64 features out of 32,768, so that people can study it. A single Triton kernel computes the gradient and updates the weights. Training takes 62 seconds on an A100, against 149 with dictionary_learning, a library in wide use, for the same error.",
  description:
    "A sparse autoencoder describes each token of a language model with 64 features out of 32,768, so that people can study the model. In Flash-SAE a single Triton kernel computes the gradient and updates the weights. Training on 20 million activations, the numbers inside the model, takes 62 seconds on an A100, against 149 with dictionary_learning, a library in wide use. The error is the same.",
  tools: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
  links: [{ label: "Source", href: "https://github.com/alepot55/flash-sae" }],
}

export default facts
