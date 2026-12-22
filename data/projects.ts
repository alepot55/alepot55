import type { Highlight, ItemLink } from "@/lib/constants"

export interface Project {
  id: string
  title: string
  /** one line with a number in it, for the page metadata and the previous and next links */
  summary: string
  /** two to four sentences: the caption on the home page and the opening of the detail page */
  description: string
  /** the two or three facts the detail page leads with */
  highlights?: Highlight[]
  technologies: string[]
  period: string
  /** what a reader can open: source, package, demo, paper */
  links?: ItemLink[]
}

export const projects: Project[] = [
  {
    id: "gpufsm",
    title: "Finite automata on the GPU",
    summary: "One automaton in 4 GPU languages, a paper at IEEE HPEC 2026",
    description:
      "The same automaton, with the same algorithm, runs 7.1 times slower in OpenAI's Triton than in CUDA. In NVIDIA Warp, just as high-level, it keeps pace. What separates them is the unit you program: a single thread, or a tile of 32 lanes. That is my paper at IEEE HPEC 2026. The figure shows one thing a tile costs, lanes that finish early and wait, and the compiler pass I wrote next to let each one leave on its own.",
    highlights: [
      { value: "7.1x", label: "Triton against CUDA", note: "median of five random automata per size, RTX 4070" },
      { value: "0.85x", label: "NVIDIA Warp against CUDA", note: "same automata, same algorithm" },
      { value: "2.3-6.7x", label: "from the pass", note: "on a synthetic loop with divergent lanes, RTX 4070" },
    ],
    technologies: ["OpenAI Triton", "CUDA", "NVIDIA Warp", "C++", "MLIR", "LLVM", "Python", "Nsight Compute"],
    period: "2025 to 2026",
    links: [
      { label: "Paper on IEEE Xplore", href: "https://doi.org/10.1109/HPEC72120.2026.11802060" },
      { label: "Artifact", href: "https://github.com/alepot55/abstraction-regret" },
      { label: "Compiler pass", href: "https://github.com/alepot55/triton-perlane-retire" },
    ],
  },
  {
    id: "upstream-compilers",
    title: "Patches in LLVM, Triton and PyTorch",
    summary: "21 patches landed in LLVM, Triton and PyTorch",
    description:
      "Bugs found by hand, by fuzzers and by my own interpreter, each sent upstream with a reproducer. Since June 2026, 21 patches have landed: seven in LLVM, seven in Triton, seven in PyTorch. Nine more bugs were fixed by other people from my reports.",
    highlights: [
      { value: "21", label: "patches landed", note: "7 in LLVM, 7 in Triton, 7 in PyTorch" },
      { value: "9", label: "bugs fixed by others", note: "from my reports, eight in Triton and one in PyTorch" },
      { value: "29", label: "still open", note: "seven are backports to the Triton 3.8 release" },
    ],
    technologies: ["C++", "MLIR", "LLVM", "OpenAI Triton", "PyTorch", "Python"],
    period: "2026",
    links: [
      { label: "LLVM", href: "https://github.com/llvm/llvm-project/pulls?q=is%3Apr+author%3Aalepot55" },
      { label: "Triton", href: "https://github.com/triton-lang/triton/pulls?q=is%3Apr+author%3Aalepot55" },
      { label: "PyTorch", href: "https://github.com/pytorch/pytorch/pulls?q=is%3Apr+author%3Aalepot55" },
    ],
  },
  {
    id: "ttsem",
    title: "ttsem: test Triton kernels without a GPU",
    summary: "14,235 kernel launches checked against a GPU, on PyPI",
    description:
      "ttsem compiles a Triton kernel with Triton's own frontend and executes the result on a CPU, following the meaning of every operation. It names the source line that reads past a tensor or races with another program, and the compiler pass that changed what a kernel computes. The figure is every launch in Triton's core test file, compared with what an RTX PRO 6000 returned.",
    highlights: [
      { value: "12,548", label: "launches bit-exact", note: "of 14,235 in test_core.py, which was also the development set" },
      { value: "1,484", label: "within float tolerance", note: "a written policy, checked per operation" },
      { value: "173", label: "different", note: "most are the order an atomic returns old values in" },
    ],
    technologies: ["Python", "OpenAI Triton", "MLIR", "PyTorch", "NumPy"],
    period: "2026",
    links: [
      { label: "Source", href: "https://github.com/alepot55/ttsem" },
      { label: "PyPI", href: "https://pypi.org/project/ttsem/" },
    ],
  },
  {
    id: "flash-sae",
    title: "Flash-SAE",
    summary: "A sparse decoder in Triton, 13.6x over the dense one",
    description:
      "A sparse autoencoder with 65,536 features uses 64 of them per token. The usual PyTorch decoder multiplies through all of them; this Triton kernel gathers the 64. The decoder's forward pass goes from 18.0 to 1.3 milliseconds on an RTX 4070.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-sae" }],
  },
  {
    id: "flash-reasoning",
    title: "Flash-Reasoning",
    summary: "One shared prefix for 256 branches, 2.54x on attention",
    description:
      "A reasoning model that explores 256 branches from one prompt usually stores that prompt 256 times. Here the branches point at one copy. The green area is the memory that is no longer needed, to scale, and attention over it runs 2.54 times faster.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-reasoning" }],
  },
  {
    id: "pvsite",
    title: "pvsite: where a solar plant may go",
    summary: "677,534 parcels of one province read, 45,728 ranked",
    description:
      "Italian law opens only certain land to ground-mounted solar. For a renewable energy developer I read the whole cadastre of a province, parcel by parcel, and ranked what the law leaves. Grey is the province of Viterbo. Green is what came through.",
    highlights: [
      { value: "677,534", label: "parcels read", note: "the whole cadastre of the province of Viterbo" },
      { value: "628,168", label: "out at the first step", note: "in none of the categories the law opens" },
      { value: "45,728", label: "ranked", note: "land worth a phone call, before any permit" },
    ],
    technologies: ["Python", "GeoPandas", "Shapely", "DuckDB", "FastAPI", "TypeScript", "MapLibre GL", "Docker"],
    period: "2026",
  },
  {
    id: "energy-forecast",
    title: "Energy Forecast IT",
    summary: "Power prices for the 7 Italian zones, one hour ahead",
    description:
      "Electricity in Italy has a different price in each of seven zones, so each has its own model. The green part of a zone is the share of error the model removes, one hour ahead, against repeating the price of a week before.",
    highlights: [
      { value: "0.34-0.39", label: "of the naive's error", note: "one hour ahead, against the price 168 hours before" },
      { value: "7.4", label: "EUR/MWh in the north", note: "mean absolute error, one hour ahead" },
      { value: "10.5", label: "EUR/MWh on Sicily", note: "the zone with the largest error" },
    ],
    technologies: ["Python", "LightGBM", "TimescaleDB", "FastAPI", "Celery", "React", "Docker"],
    period: "2026",
  },
  {
    id: "perivallon-thesis",
    title: "Finding landfills in a satellite image",
    summary: "Master's thesis: objects found go from 28 to 66 percent",
    description:
      "At 120 cm per pixel one cell of a classifier's map covers 38 metres of ground, and a heap of waste is 7.5. I trained it next to a teacher that sees the same scene at 30 cm. The teacher is needed for training only: afterwards the classifier finds 66 percent of the objects instead of 28, from the coarse image alone.",
    highlights: [
      { value: "0.28 to 0.66", label: "recall at 120 cm", note: "top 10 percent of the area, mean of six runs" },
      { value: "0.57 to 0.79", label: "recall at 60 cm", note: "the 30 cm teacher reaches 0.82" },
      { value: "0.10", label: "same head, no teacher", note: "at 60 cm, the score of a random map" },
    ],
    technologies: ["Python", "PyTorch", "Swin Transformer", "Knowledge Distillation", "Remote Sensing"],
    period: "2026",
  },
  {
    id: "slam-gaussian-splatting",
    title: "SplatSLAM",
    summary: "An apartment rebuilt from RGB video, bachelor's thesis, 2024",
    description:
      "My bachelor's thesis at Sapienza: rooms rebuilt from ordinary video as a cloud of 3D Gaussians, with no depth sensor. Everything in this clip is rendered from the map, from viewpoints the camera never held.",
    technologies: ["Python", "PyTorch", "Nerfstudio", "CUDA"],
    period: "2024",
    links: [{ label: "Source", href: "https://github.com/alepot55/SplatSLAM" }],
  },
  {
    id: "atlas-mm",
    title: "atlas-mm: two market makers, one market",
    summary: "An order book at 134,000 orders per second, 2 market makers",
    description:
      "A limit order book simulator at 134,000 orders per second, and two agents that quote into it. One follows the closed formula of Avellaneda and Stoikov, one learned with PPO. The lines are what each is holding: the formula stays close to flat for most of the run, the learner swings to its limit and back. Both lose money.",
    highlights: [
      { value: "134K", label: "orders per second", note: "pure Python, price and time priority" },
      { value: "7.19", label: "inventory deviation, formula", note: "against 22.40 for PPO, same market, one seed" },
      { value: "-1.69", label: "final PnL, formula", note: "against -19.23 for PPO: neither earns" },
    ],
    technologies: ["Python", "Z3 SMT Solver", "Gymnasium", "Stable-Baselines3"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/atlas-mm" }],
  },
  {
    id: "agentrial",
    title: "agentrial: repeat the run, bound the rate",
    summary: "Confidence intervals for AI agents, 450 tests, on PyPI",
    description:
      "An agent that passes once has shown little. agentrial runs each case many times and reports the interval its true pass rate sits in. This is a recorded run on seven cases: move the slider to see what 3 trials would have told you.",
    technologies: ["Python", "Statistics", "LLM APIs", "CI/CD"],
    period: "2025 to 2026",
    links: [
      { label: "Source", href: "https://github.com/alepot55/agentrial" },
      { label: "PyPI", href: "https://pypi.org/project/agentrial/" },
    ],
  },
  {
    id: "verify-cbl",
    title: "Verify-CBL",
    summary: "42 of 42 rounding cases classified, 19 of them by Z3",
    description:
      "Moving a bank's COBOL to Java can change a cent and nothing else. This tool translates one statement with a language model, then looks for an input where the two disagree: Z3 first, random sampling when Z3 runs out of time.",
    technologies: ["Python", "Z3 SMT Solver", "LLM APIs", "Formal Verification"],
    period: "2026",
    links: [
      { label: "Source", href: "https://github.com/alepot55/verify-cbl" },
      { label: "Video", href: "https://youtu.be/2Tv3cGaI6PM" },
    ],
  },
  {
    id: "music-genre-classification",
    title: "Which genre is this?",
    summary: "82.3 percent on GTZAN with whole songs held out",
    description:
      "Ten genres, 2,000 clips the network never heard, from songs it never heard. It gets 82.3 percent right. It knows all 200 classical clips; rock is the one it scatters over everything else.",
    technologies: ["Python", "TensorFlow", "Keras", "Scikit-learn"],
    period: "2025",
    links: [{ label: "Source", href: "https://github.com/alepot55/MGC-GTZAN" }],
  },
  {
    id: "chessboard-js",
    title: "Chessboard.js",
    summary: "A chess board for the web, on npm since 2024",
    description:
      "A board for any web page, with the rules inside: it refuses an illegal move and knows a checkmate. This is the package itself, so play a move.",
    technologies: ["JavaScript", "npm", "Rollup", "Jest"],
    period: "2024 to 2026",
    links: [
      { label: "Source", href: "https://github.com/alepot55/Chessboard.js" },
      { label: "npm", href: "https://www.npmjs.com/package/@alepot55/chessboardjs" },
      { label: "Docs", href: "https://sites.google.com/view/chessboard-js/home" },
    ],
  },
  {
    id: "foodwise",
    title: "Foodwise",
    summary: "An app against food waste, Huawei Tech4Good finalist 2024",
    description:
      "An app that knows what is in the kitchen and what is about to expire, and suggests what to cook with it. I led the team that brought it to Huawei's Tech4Good 2024: it won in Italy and went to the global finals in China.",
    technologies: ["React", "Vite", "Tailwind CSS"],
    period: "2024",
    links: [
      { label: "Prototype", href: "https://alepot55.github.io/foodwise.github.io/" },
      { label: "Source", href: "https://github.com/alepot55/foodwise.github.io" },
    ],
  },
  {
    id: "concepthub-ai",
    title: "ConceptHub",
    summary: "Books into summaries and mind maps, 2024",
    description:
      "Paste the text of a book and get back a summary and a map of its ideas. My first full product around a language model, from the prompt to the database.",
    technologies: ["React", "TypeScript", "PostgreSQL", "Python", "FastAPI", "GCP", "Docker", "LLM APIs"],
    period: "2024",
    links: [{ label: "Site", href: "https://concepthub-chi.vercel.app/" }],
  },
]
