## 24 values written past the end, on a test that usually passes

```
KernelFault: kernel `add_kernel`, launch 1:
suite_no_mask.py:15: tl.store(out_ptr + offs, x + y)
writes 24 element(s) past the end of the tensor passed as out_ptr.
```

The kernel adds two vectors of 1,000 numbers in blocks of 256, and the store has no mask. On a GPU this usually passes, because memory is handed out in rounded sizes. Triton's own interpreter, `TRITON_INTERPRET=1`, runs the Python source with NumPy: on this test it corrupts memory and aborts without naming the cause. ttsem runs what the compiler produced and names the line.

## 14,235 launches compared with an RTX PRO 6000

They are all the launches of Triton's `test_core.py`, counted in the figure above. Most of the 173 that differ come from the order in which an atomic operation returns old values. I also developed against this file, so the numbers measure how much of it ttsem covers. The recordings from the GPU are not published.

## 88 stages of one compilation, the first 23 correct

To find the pass that broke a kernel, ttsem executes the program that each pass receives and compares it with what the GPU returned. For [Triton issue 11519](https://github.com/triton-lang/triton/issues/11519) the GPU ran the miscompiled kernel: the first 23 stages, still correct, disagree with it, and from `tritongpu-fuse-nested-loops` on they agree. The bug was [fixed upstream](https://github.com/triton-lang/triton/pull/11521), and `python -m ttsem demo` replays it.

## 0 races with the barriers in place, 1,435 with them removed

The race detector ran over 9,372 compiled programs from the same tests. As they are, it reports none. With every barrier stripped out it reports 1,435, so it does see the races that barriers prevent.

## 856 wrong answers from `torch.compile`, all flagged, with 90 false alarms

On a GPU `torch.compile` generates Triton kernels, so ttsem can check those too. I generated 3,292 programs that change tensors in place and compiled each one. On the GPU 856 return a wrong result, and ttsem flags every one of them, plus 90 that the GPU got right. I tuned the detector on these same families of programs. On programs drawn at random it caught 74 of 88, with 50 false alarms.

## Version 0.2.1 on PyPI, under the MIT licence

`pip install "ttsem[triton]"` is enough on Linux, on a laptop or in CI, with no GPU.
