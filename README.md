**Forward Deployed AI Engineer at BCG X, Milan.** MSc in Computer Science and Engineering, Politecnico di Milano, 110/110.

**[Portfolio](https://alepot55.github.io/alepot55/)** &nbsp; [LinkedIn](https://linkedin.com/in/alepot55) &nbsp; [ap.alessandro.potenza@gmail.com](mailto:ap.alessandro.potenza@gmail.com)

<p><a href="https://alepot55.github.io/alepot55/projects/gpufsm/"><picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/tile-wide-dark.svg">
  <source media="(prefers-color-scheme: dark)" srcset="profile/tile-narrow-dark.svg">
  <source media="(min-width: 1012px)" srcset="profile/tile-wide-light.svg">
  <img src="profile/tile-narrow-light.svg" width="100%" alt="The titles of 32 of my pull requests, one per line, 21 landed and 11 open. The space from the end of each line to the end of the longest is green.">
</picture></a></p>

32 of my pull requests to LLVM, Triton and PyTorch: 21 landed, the 11 in grey are open. Each title stands for one of the 32 lanes of a GPU tile, and every lane reads one character per step. A lane that has finished keeps stepping until the longest is done, and green is those extra steps.

[My paper at IEEE HPEC 2026](https://doi.org/10.1109/HPEC72120.2026.11802060) compares Triton with CUDA, and [my compiler pass](https://github.com/alepot55/triton-perlane-retire) lets each lane leave the loop on its own. The kernel of its benchmark runs 3.7 times faster on an RTX 4070, the best case for the pass.

<br>

## 21 patches landed: 7 in LLVM, 7 in Triton, 7 in PyTorch

<p><a href="https://alepot55.github.io/alepot55/projects/upstream-compilers/"><picture>
  <source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/upstream-wide-dark.svg">
  <source media="(prefers-color-scheme: dark)" srcset="profile/upstream-narrow-dark.svg">
  <source media="(min-width: 1012px)" srcset="profile/upstream-wide-light.svg">
  <img src="profile/upstream-narrow-light.svg" width="100%" alt="Every pull request I sent to LLVM, Triton, PyTorch, sparsify and FlagGems from June to December 2026, one line each from the day it opened: 21 landed, 29 open, 11 closed.">
</picture></a></p>

| One from each | What was wrong |
| --- | --- |
| [LLVM 216851](https://github.com/llvm/llvm-project/pull/216851) | `mlir-opt --mem2reg` crashed on an empty buffer |
| [Triton 10766](https://github.com/triton-lang/triton/pull/10766) | A dropped half of a tensor kept its 16,384 bytes of shared memory |
| [PyTorch 198010](https://github.com/pytorch/pytorch/pull/198010) | A scatter overwrote the tensor it was still reading |

The full lists: merged in [LLVM](https://github.com/llvm/llvm-project/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged) and in [Triton](https://github.com/triton-lang/triton/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged), commits in [PyTorch](https://github.com/pytorch/pytorch/commits/main/?author=alepot55). Other people fixed nine more bugs from my reports. Of the 29 still open, seven are backports to Triton 3.8.

<br>

## Eight more works, each with its own page

<p><a href="https://alepot55.github.io/alepot55/projects/ttsem/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/ttsem-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/ttsem-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/ttsem-wide-light.svg"><img src="profile/ttsem-narrow-light.svg" width="50%" alt="ttsem: 14,235 kernel launches checked against a GPU, one cell each. 173 differ."></picture></a><a href="https://alepot55.github.io/alepot55/projects/agentrial/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/agentrial-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/agentrial-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/agentrial-wide-light.svg"><img src="profile/agentrial-narrow-light.svg" width="50%" alt="agentrial: the 95 percent interval of the pass rate of seven agent tests, after 20 runs of each. One passed 14 times."></picture></a>
<a href="https://alepot55.github.io/alepot55/projects/pvsite/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/pvsite-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/pvsite-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/pvsite-wide-light.svg"><img src="profile/pvsite-narrow-light.svg" width="50%" alt="pvsite: the province of Viterbo, and in green the land where a solar plant may go"></picture></a><a href="https://alepot55.github.io/alepot55/projects/energy-forecast/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/energy-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/energy-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/energy-wide-light.svg"><img src="profile/energy-narrow-light.svg" width="50%" alt="Energy Forecast IT: the seven Italian price zones, each filled by the share of error its model removes, 61 to 66 percent"></picture></a>
<a href="https://alepot55.github.io/alepot55/projects/perivallon-thesis/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/landfills-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/landfills-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/landfills-wide-light.svg"><img src="profile/landfills-narrow-light.svg" width="50%" alt="Master's thesis: a cell of 38 metres, and the 7.5 metre heap of waste inside it"></picture></a><a href="https://alepot55.github.io/alepot55/projects/slam-gaussian-splatting/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/splatslam-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/splatslam-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/splatslam-wide-light.svg"><img src="profile/splatslam-narrow-light.svg" width="50%" alt="SplatSLAM: a living room rebuilt from video as 3D Gaussians"></picture></a>
<a href="https://alepot55.github.io/alepot55/projects/atlas-mm/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/atlas-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/atlas-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/atlas-wide-light.svg"><img src="profile/atlas-narrow-light.svg" width="50%" alt="atlas-mm: what two market makers hold over 5,000 steps of the same market"></picture></a><a href="https://alepot55.github.io/alepot55/projects/flash-sae/"><picture><source media="(min-width: 1012px) and (prefers-color-scheme: dark)" srcset="profile/flash-sae-wide-dark.svg"><source media="(prefers-color-scheme: dark)" srcset="profile/flash-sae-narrow-dark.svg"><source media="(min-width: 1012px)" srcset="profile/flash-sae-wide-light.svg"><img src="profile/flash-sae-narrow-light.svg" width="50%" alt="Flash-SAE: a field of 65,536 features with the 64 in use in green"></picture></a></p>

<br>

## Code

- [ttsem](https://github.com/alepot55/ttsem): runs the MLIR of a Triton kernel on a CPU and names the line that reads out of bounds or races, [on PyPI](https://pypi.org/project/ttsem/)
- [triton-perlane-retire](https://github.com/alepot55/triton-perlane-retire): the compiler pass, a plugin for Triton 3.8
- [abstraction-regret](https://github.com/alepot55/abstraction-regret): code and data of the paper, one automaton in CUDA, Triton and Warp
- [agentrial](https://github.com/alepot55/agentrial): repeats the tests of an AI agent and gives the 95 percent interval of the pass rate, [on PyPI](https://pypi.org/project/agentrial/)
- [verify-cbl](https://github.com/alepot55/verify-cbl): translates a COBOL statement to Java and looks for an input where the two disagree
- [flash-sae](https://github.com/alepot55/flash-sae): the decoder of a sparse autoencoder in Triton, 18.0 to 1.3 milliseconds on an RTX 4070
- [flash-reasoning](https://github.com/alepot55/flash-reasoning): attention over 256 branches that share one copy of their prompt
- [atlas-mm](https://github.com/alepot55/atlas-mm): a limit order book in Python, 134,000 orders per second
- [SplatSLAM](https://github.com/alepot55/SplatSLAM): bachelor's thesis, rooms from RGB video as 3D Gaussians
- [Chessboard.js](https://github.com/alepot55/Chessboard.js): a chess board for the web that refuses illegal moves, [on npm](https://www.npmjs.com/package/@alepot55/chessboardjs)
- [MGC-GTZAN](https://github.com/alepot55/MGC-GTZAN): music genres, 82.3 percent on held-out songs
- [foodwise](https://github.com/alepot55/foodwise.github.io): a prototype against food waste, global finals of Huawei Tech4Good 2024

Also the author of [a computer science manual](https://shop.enneditore.it/products/informatica-per-i-concorsi-pubblici-2026-manuale-di-teoria-e-quiz-commentati) for Italian public-sector exams, 432 pages, 2026.
