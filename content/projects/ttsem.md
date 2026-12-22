## 24 values written past the end, on a test that usually passes

```
KernelFault: kernel `add_kernel`, launch 1:
suite_no_mask.py:15: tl.store(out_ptr + offs, x + y)
writes 24 element(s) past the end of the tensor passed as out_ptr.
```

The kernel adds two vectors of 1,000 numbers in blocks of 256, and the store has no mask. On a GPU this usually passes, because memory is handed out in rounded sizes. ttsem runs the same test with no GPU and names the line.

## 14,235 launches compared with an RTX PRO 6000

| Outcome | Launches |
| --- | --- |
| Same bits | 12,548 |
| Equal within a written float tolerance | 1,484 |
| Different | 173 |
| Not modelled | 29 |
| Undefined | 1 |

They are all the launches of Triton's `test_core.py`. I also developed against that file, so this measures coverage of it and is not a held-out score. The recordings from the GPU are not published.

## 88 stages of one compilation, and the bug is in the 23rd

A miscompiled kernel is wrong at the end, and the question is which pass made it wrong. ttsem executes the program that each pass receives and compares all of them with the GPU's answer. On [Triton issue 11519](https://github.com/triton-lang/triton/issues/11519) the verdict changes at `tritongpu-fuse-nested-loops`; the bug was [fixed upstream](https://github.com/triton-lang/triton/pull/11521), and `python -m ttsem demo` replays it.

## 0 races with the barriers in place, 1,435 with them removed

The race detector ran over 9,372 compiled programs from the same tests. As they are, it reports none. With every barrier stripped out it reports 1,435, so it does see the races that barriers prevent.

## 856 wrong answers from `torch.compile`, all flagged, with 90 false alarms

I generated 3,292 programs that change tensors in place and compiled each one. On the GPU 856 return a wrong result, and ttsem flags every one of them, plus 90 that the GPU got right. I tuned the detector on the same five families of programs; on random ones it caught 74 of 88.

## Version 0.2.1 on PyPI, under the MIT licence

`pip install "ttsem[triton]"` is enough, on a laptop or in CI.
