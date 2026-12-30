## A dense decoder multiplies mostly zeros

The features are read from the internal state of the language model at one token. The encoder keeps the 64 largest of 65,536 and sets the others to zero. A dense decoder then multiplies a list that is 99.9 percent zeros. This kernel receives the 64 indices and their values, reads those 64 rows of the decoder, and adds them up.

## With the encoder, 40.9 milliseconds become 23.0

::figure forward

The encoder is a matrix product in PyTorch in both bars, written in two slightly different ways. It has to compute all 65,536 features to find the 64 largest, and it is now 94 percent of the time. The repository has no time for the whole pass, so the totals are sums.

## Measured on one GPU, against a dense decoder

These are forward passes on an RTX 4070, in 16-bit numbers (bfloat16), with 1,024 tokens at a time and a model 4,096 numbers wide. PyTorch can also skip the zeros (`embedding_bag`), and this kernel was not compared with that.
