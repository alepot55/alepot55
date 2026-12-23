## On a GPU, right on 768 numbers and wrong on 2,097,152

::figure five-runs

On an RTX 4070 the compiled line gets a small tensor right every time, so a test at that size passes. A large one is wrong in four runs of five, each time in a different number of places, and PyTorch raises no error. On a CPU it is wrong at both sizes.

## How I found it: 28 of 540 generated programs fail, all on this line

::figure found

I was generating programs that overwrite one part of a tensor with another, and comparing each one, compiled, with plain PyTorch. On the GPU none of these 540 failed at a small size, and 28 did at a large one. [ttsem](/projects/ttsem/), my interpreter for GPU programs, stopped at the same 28 from the code made for the small size, where the GPU is still right.

## The fix is 5 lines of code, and all 13 ways of writing the line come out right

::figure fix

The compiler had dropped the `clone()`, so the line read a tensor while it was writing over it. The new lines ask whether the source and the target share memory, and if they do, the result goes to a new tensor. The test that goes with them runs on a CPU, where the fault shows at any size.

## 30 hours from the report to the merge

::figure hours

An hour after the report I posted the cause and asked where a fix should go. On torch 2.15.0 the script of the report finds no wrong number.

## The cause: the GPU program reads and writes the same 256 numbers

::figure kernel

This is what the compiler wrote for three rows of 256 numbers. It reads the first two rows and writes them one row further on. The call passes the same tensor, `arg0_1`, as input and as output, because the copy that kept the two apart is gone.

## In order, 8 of 9 numbers are lost; in three blocks, 0 to 2

::figure in-place

A CPU goes from first to last, so each read finds what was just written. A GPU moves blocks of numbers at the same time, in no fixed order. A number is lost only where two blocks meet, and a small tensor fits in one block.

## Two steps of the compiler, each right alone, take 4 tensors down to 1

::figure steps

The first step removes copies, which is right while every operation returns a new tensor. The second saves memory by writing into `x`, which is right if nobody needs the old values any more. It checked who reads `x` after the operation, and never what the operation itself reads.

## The same cause had 2 more ways in, and the search found 3 more faults

::figure after
