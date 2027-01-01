## A few features describe each token

Inside a language model each token is a long list of numbers. A sparse autoencoder learns a dictionary of patterns, called features, and describes the token with a few of them. Here it has 32,768 features and uses 64 for each token.

## A step is faster than in three other libraries

::figure step

[dictionary_learning](https://github.com/saprmarks/dictionary_learning), [SAELens](https://github.com/decoderesearch/SAELens) and [sparsify](https://github.com/EleutherAI/sparsify) train the same kind of autoencoder. Over 12 combinations of size and kind, a step of Flash-SAE is 1.3 to 4.5 times as fast as in the quickest of them. At the largest size it takes 16.3 GB of memory, against 22.8 for sparsify, the next lowest.

## One kernel computes the gradient and applies it

The gradient says how to change each weight. A dense step multiplies every feature by every token to get it, stores it, then reads it again to update the weights. This kernel takes each feature with only the tokens that use it, and updates its weights at once, so the gradient is never stored.

## It learns the same weights as dictionary_learning

In 32-bit numbers a step gives the same weights, up to rounding. A test trains the two side by side and compares every weight after every step. In the training above, in 16-bit numbers, both end at an error of 0.250. sparsify ends slightly lower, at 0.244 against 0.250, after 154 seconds.
