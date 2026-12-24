## On a GPU only large tensors come out wrong

::figure five-runs

On an RTX 4070 the compiled line gets a small tensor right every time, so a test at that size passes. A large one is wrong in four runs of five, each time in a different number of places. PyTorch raises no error. On a CPU both sizes come out wrong.

## I found it by testing generated programs

::figure found

Each program overwrites one part of a tensor with another, and I compared its compiled version with plain PyTorch. On the GPU none of these 540 failed at a small size. At a large one 28 did, all on this line. [ttsem](/projects/ttsem/), my interpreter for GPU programs, stopped at the same 28 from the code made for the small size, where the GPU is still right.

## The fix checks whether source and target share memory

::figure fix

The compiler had dropped the `clone()`, so the line read a tensor while it was writing over it. Now, if the source and the target share memory, the result goes to a new tensor. The test that goes with the fix runs on a CPU, where the fault shows at any size.

## How the fix got into PyTorch

::figure hours

After the report I posted the cause and asked where a fix should go. On torch 2.15.0 the script in the report finds no wrong number.

## The GPU program reads and writes the same numbers

::figure kernel

The compiler wrote this program for three rows of 256 numbers. It reads the first two rows and writes them one row further on. The call passes the same tensor, `arg0_1`, as input and as output, because the copy that kept the two apart is gone.

## A CPU loses more numbers than a GPU

::figure in-place

A CPU goes from first to last, so each read finds the number just written. A GPU moves blocks of numbers at the same time, in no fixed order. A number is lost only where two blocks meet, and a small tensor fits in one block.

## The bug comes from two compiler steps, each right alone

::figure steps

The first step removes copies, which is right while every operation returns a new tensor. The second saves memory by writing into `x`, which is right if nobody needs the old values any more. It checked who reads `x` after the operation, and never what the operation itself reads.

## Five more lines that came out wrong

::figure after
