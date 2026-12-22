## 64 features in use, 65,536 multiplied

A sparse autoencoder rewrites one activation of a language model as a few features out of a very long list, so that a person can read them. The encoder keeps the 64 largest. A dense decoder then multiplies a matrix that is 99.9 percent zeros.

## The decoder goes from 18.0 to 1.3 milliseconds

The kernel receives the 64 indices and their values, reads those 64 columns, and adds them up. The bytes it reads grow with `batch * k * d_model` and do not depend on the number of features.

| Step | PyTorch | Flash-SAE | Ratio |
| --- | --- | --- | --- |
| Encoder | 22.9 ms | 21.7 ms | 1.06x |
| Decoder | 18.0 ms | 1.3 ms | 13.6x |
| Both | 40.9 ms | 23.0 ms | 1.78x |

These are forward passes on one RTX 4070, in bfloat16, with a batch of 1,024 and a model width of 4,096. PyTorch can also decode sparsely with `embedding_bag`, and I did not measure against that.

## The encoder is still PyTorch, and it is now 94 percent of the time

It is a dense product followed by a top 64, and only the decoder is a Triton kernel.
