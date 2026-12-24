import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "flash-sae",
  label: "Flash-SAE",
  title: "Flash-SAE",
  meta: "2026",
  summary: "A sparse autoencoder's decoder that reads only the features in use",
  brief:
    "A sparse autoencoder describes each token of a language model with 64 features out of 65,536, so that people can study it. This Triton kernel reads only those 64: on an RTX 4070 the decoder takes 1.3 milliseconds, against 18.0 for a dense one in PyTorch. The sum with the encoder, still PyTorch, goes from 40.9 to 23.0.",
  description:
    "A sparse autoencoder describes each token of a language model with 64 features out of 65,536, so that people can study the model. A dense decoder multiplies through all of them, and this Triton kernel reads only the 64. On an RTX 4070 the decoder's forward pass takes 1.3 milliseconds, against 18.0 for the dense one in PyTorch. The encoder is still PyTorch. The two times add up to 40.9 before and 23.0 after.",
  tools: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
  links: [{ label: "Source", href: "https://github.com/alepot55/flash-sae" }],
}

export default facts
