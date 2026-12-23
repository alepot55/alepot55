## 64 features in use, 65,536 multiplied

The features are read from the internal state of the language model at one token. The encoder keeps the 64 largest of 65,536 and sets the others to zero, so a dense decoder multiplies a list that is 99.9 percent zeros.

## The decoder goes from 18.0 to 1.3 milliseconds

::figure forward

The kernel receives the 64 indices and their values, reads those 64 rows of the decoder, and adds them up. What it reads depends on those 64 and on the width of the model, and stays the same with a longer list of features. The decoder alone is 13.6 times faster than the dense one, before rounding. The encoder is the same PyTorch in both bars, timed twice, and the sum goes from 40.9 to 23.0 milliseconds. The repository has no separate time for the whole pass.

These are forward passes on one RTX 4070, in 16-bit numbers (bfloat16), with 1,024 tokens at a time and a model 4,096 numbers wide. PyTorch can also skip the zeros, with `embedding_bag`, and I did not measure against that.

## The encoder is still PyTorch, and it is now 94 percent of the sum

It has to compute all 65,536 features to find the 64 largest. Only the decoder is a Triton kernel.
