## A dense decoder multiplies mostly zeros

The features are read from the internal state of the language model at one token. The encoder keeps the 64 largest of 65,536 and sets the others to zero. A dense decoder then multiplies a list that is 99.9 percent zeros.

## The decoder goes from 18.0 to 1.3 milliseconds

::figure forward

The kernel receives the 64 indices and their values, reads those 64 rows of the decoder, and adds them up, however long the list of features is. The encoder is the same PyTorch in both bars, timed twice. The repository has no time for the whole pass, so the totals are sums.

These are forward passes on one RTX 4070, in 16-bit numbers (bfloat16), with 1,024 tokens at a time and a model 4,096 numbers wide. PyTorch can also skip the zeros (`embedding_bag`), and I did not measure against that.

## Most of the time is now in the encoder

The encoder is still PyTorch, and it is 94 percent of the sum of the two times. It has to compute all 65,536 features to find the 64 largest. Only the decoder is a Triton kernel.
