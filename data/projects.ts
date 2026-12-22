import type { Highlight, ItemLink } from "@/lib/constants"

export interface Project {
  id: string
  title: string
  /** one line, for the list. What it is, not why it matters. */
  summary: string
  /** the full paragraph, for the detail page */
  description: string
  /** the two or three facts the detail page leads with */
  highlights?: Highlight[]
  technologies: string[]
  period: string
  category: "ai-ml" | "systems" | "data" | "web" | "research"
  /** what a reader can open: source, package, demo, paper */
  links?: ItemLink[]
  featured?: boolean
}

export const projects: Project[] = [
  {
    id: "gpufsm",
    title: "gpufsm",
        summary:
      "A Triton pass that recovers 2.3-6.7x on automata kernels",
        description:
      "I traced the 10.2x gap between Triton and hand-written CUDA on finite automata to one thing the tile IR cannot express, then built the compiler pass that recovers 2.3 to 6.7x of it. The work started as a 2025 Advanced Computer Architectures course project with Francesco Poloni that Davide Conficconi and Filippo Del Nero (NECST Laboratory) proposed and supervised. The measurement paper was presented at IEEE HPEC 2026 and is in IEEE Xplore.",
    highlights: [
      {
        value: "2.3-6.7x",
        label: "on control-bound kernels",
        note: "RTX 4070, oracle-gated in both modes",
      },
      {
        value: "15.3x",
        label: "more cycles stalled than CUDA",
        note: "at matched occupancy, issuing fewer instructions",
      },
      {
        value: "1.00x",
        label: "on the pointer-chase control",
        note: "maximal memory irregularity, no scalar control, no gain: the prediction held",
      },
    ],
    technologies: ["OpenAI Triton", "CUDA", "C++", "MLIR", "LLVM", "Python", "Nsight Compute"],
    period: "2025 - 2026",
    category: "research",
    featured: true,
    links: [
      { label: "Paper, IEEE Xplore", href: "https://doi.org/10.1109/HPEC72120.2026.11802060" },
      { label: "triton#10773, declined", href: "https://github.com/triton-lang/triton/issues/10773" },
      { label: "Compiler pass", href: "https://github.com/alepot55/triton-perlane-retire" },
    ],
  },
  {
    id: "flash-reasoning",
    title: "Flash-Reasoning",
        summary:
      "2.54x on reasoning attention by sharing the KV prefix",
        description:
      "Triton attention kernels for reasoning LLMs that reuse the KV prefix branches share. 2.54x over standard attention and 1,194 GB/s effective, above the card's 900 GB/s HBM peak, because the shared blocks stay in L2.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python", "LLM Inference"],
    period: "2026",
    category: "systems",
    featured: true,
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-reasoning" }],
  },
  {
    id: "flash-sae",
    title: "Flash-SAE",
        summary:
      "13.6x on the SAE decoder forward, 1.78x end to end",
        description:
      "Triton kernels for sparse autoencoders. PyTorch materialises the dense latent matrix even though 99 percent of features are inactive; fusing the gather removes it. 13.6x faster decoder forward and 97 percent less memory, drop-in with autograd.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python", "Mechanistic Interpretability"],
    period: "2026",
    category: "systems",
    featured: true,
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-sae" }],
  },
  {
    id: "perivallon-thesis",
    title: "Reading landfills off a satellite",
        summary:
      "Master's thesis: landfill localisation 28 to 66 percent at 120 cm",
        description:
      "My master's thesis at Politecnico di Milano, defended in December 2026, with Piero Fraternali as advisor and Thomas Martinoli and Enrico Targhini as co-advisors. A classifier trained on 120 cm satellite images with one yes or no label each learns where the waste is from a teacher that sees the same scene at 30 cm, during training only. The objects found in the top 10 percent of its map go from 28 to 66 percent. It builds on the waste detection pipeline of PERIVALLON, a Horizon Europe project.",
    highlights: [
      { value: "0.28 to 0.66", label: "recall at 120 cm", note: "top 10 percent of the area, mean of six runs" },
      { value: "0.57 to 0.79", label: "recall at 60 cm", note: "the 30 cm teacher reaches 0.82" },
      { value: "0.10", label: "same head, no teacher", note: "at 60 cm, the score of a random map" },
    ],
    technologies: [
      "Python",
      "PyTorch",
      "Swin Transformer",
      "Computer Vision",
      "Knowledge Distillation",
      "Weakly Supervised Learning",
      "Remote Sensing",
    ],
    period: "2026",
    category: "research",
    featured: true,
  },
  {
    id: "energy-forecast",
    title: "Energy Forecast IT",
        summary:
      "rMAE 0.34 to 0.39 across all 7 Italian power zones",
        description:
      "Day-ahead electricity price forecasting for a client, one model per Italian bidding zone. On real ENTSO-E history from 2022 to April 2026 the models land at rMAE 0.34 to 0.39, a third of the weekly naive's error.",
    technologies: [
      "Python",
      "LightGBM",
      "TimescaleDB",
      "FastAPI",
      "Celery",
      "Streamlit",
      "Docker",
      "Time-Series Forecasting",
    ],
    period: "2026",
    category: "ai-ml",
    featured: true,
  },
  {
    id: "pvsite",
    title: "pvsite",
        summary:
      "677,534 parcels read, 611 big enough to build on",
        description:
      "I read the whole cadastre of an Italian province for a client, 677,534 parcels on Viterbo, and returned the ones where a photovoltaic plant is legally buildable. 611 are on their own large enough for his smallest plant. None has been built on yet.",
    highlights: [
      {
        value: "677,534",
        label: "parcels read on Viterbo",
        note: "the whole cadastre of one province, one run",
      },
      {
        value: "628,168",
        label: "out before any scoring runs",
        note: "statutory eligibility alone, 92.7 percent of the input",
      },
      {
        value: "611",
        label: "large enough on their own",
        note: "2.25 usable hectares, the client's smallest plant at 1.5 MWp",
      },
    ],
    technologies: [
      "Python",
      "GeoPandas",
      "Shapely",
      "DuckDB",
      "FastAPI",
      "TypeScript",
      "MapLibre GL",
      "Docker",
    ],
    period: "2026",
    category: "data",
    featured: true,
  },
  {
    id: "atlas-mm",
    title: "atlas-mm",
        summary:
      "134K orders per second, 4 book invariants proved in Z3",
        description:
      "A limit order book simulator with a formally verified market maker. From-scratch L2 matching at 134,000 orders per second, the Avellaneda-Stoikov model against a PPO agent, and four book invariants proved in Z3 for every input.",
    technologies: [
      "Python",
      "Z3 SMT Solver",
      "Formal Verification",
      "Gymnasium",
      "Stable-Baselines3",
      "GARCH",
      "Quantitative Finance",
    ],
    period: "2026",
    category: "ai-ml",
    featured: true,
    links: [{ label: "Source", href: "https://github.com/alepot55/atlas-mm" }],
  },
  {
    id: "verify-cbl",
    title: "Verify-CBL",
        summary:
      "Z3 proved 42 of 42 LLM translations of legacy code",
        description:
      "An LLM translates legacy financial code, then Z3 proves the translation behaves identically for every input. It agreed with the ground truth on all 42 benchmark cases, including ones with penny drift no test suite would catch.",
    technologies: [
      "Python",
      "Z3 SMT Solver",
      "LLM Integration",
      "Formal Verification",
      "Neuro-Symbolic AI",
    ],
    period: "2026",
    category: "ai-ml",
    featured: true,
    links: [{ label: "Source", href: "https://github.com/alepot55/verify-cbl" }],
  },
  {
    id: "agentrial",
    title: "agentrial",
        summary:
      "Wilson intervals for agents, on PyPI, 450 tests",
        description:
      "The pytest for AI agents. Run an agent a hundred times and get Wilson confidence intervals instead of anecdotes, with step-level failure attribution by Fisher exact test. Published on PyPI, 450 tests, 45 models tracked.",
    technologies: [
      "Python",
      "Statistics",
      "LLM APIs",
      "FastAPI",
      "VS Code Extension",
      "CI/CD",
      "PyPI",
    ],
    period: "2026",
    category: "ai-ml",
    links: [
      { label: "Source", href: "https://github.com/alepot55/agentrial" },
      { label: "PyPI", href: "https://pypi.org/project/agentrial/" },
    ],
  },
  {
    id: "slam-gaussian-splatting",
    title: "SplatSLAM",
        summary:
      "Dense SLAM from RGB video using 3D Gaussian Splatting",
        description:
      "Real-time 3D mapping from monocular RGB video using 3D Gaussian Splatting, built as a Nerfstudio extension. My bachelor's thesis at Sapienza. Dense photo-realistic reconstruction without a depth sensor.",
    technologies: [
      "Python",
      "PyTorch",
      "Computer Vision",
      "SLAM",
      "3D Reconstruction",
      "CUDA",
      "Nerfstudio",
    ],
    period: "2024",
    category: "research",
    links: [{ label: "Source", href: "https://github.com/alepot55/SplatSLAM" }],
  },
  {
    id: "concepthub-ai",
    title: "ConceptHub",
        summary:
      "Book summaries and concept maps, 3 record types, 2024",
        description:
      "A platform that turns plain text into book summaries and concept maps, built end to end.",
    technologies: [
      "React",
      "TypeScript",
      "PostgreSQL",
      "Python",
      "FastAPI",
      "GCP",
      "Docker",
      "LLM APIs",
    ],
    period: "2024",
    category: "web",
    links: [{ label: "Live demo", href: "https://concepthub-chi.vercel.app/" }],
  },
  {
    id: "music-genre-classification",
    title: "Music Genre Classification",
        summary:
      "82 to 83 percent on GTZAN, with a leak-free split",
        description:
      "Music genre classification on GTZAN with the track-level split the published numbers usually skip. The leakage-free score is lower than the literature's and it is the one reported here.",
    technologies: [
      "Python",
      "PyTorch",
      "Scikit-learn",
      "Computer Vision",
      "Jupyter",
      "Mel-Spectrograms",
    ],
    period: "2024",
    category: "ai-ml",
    links: [{ label: "Source", href: "https://github.com/alepot55/MGC-GTZAN" }],
  },
  {
    id: "chessboard-js",
    title: "Chessboard.js",
        summary:
      "A dependency-free chess board, published on npm",
        description:
      "A chess board component for the web with no dependencies: FEN positions, move handling, programmatic control. Published on npm.",
    technologies: ["JavaScript", "TypeScript", "npm", "Node.js"],
    period: "2023",
    category: "web",
    links: [
      { label: "Source", href: "https://github.com/alepot55/Chessboard.js" },
      { label: "npm", href: "https://www.npmjs.com/package/@alepot55/chessboardjs" },
      { label: "Docs", href: "https://sites.google.com/view/chessboard-js/home" },
    ],
  },
  {
    id: "upstream-compilers",
    title: "Upstream compiler patches",
        summary:
      "20 patches merged in LLVM, Triton and PyTorch",
        description:
      "Bugs I hit while building on Triton, MLIR and PyTorch, sent upstream instead of worked around. Twenty patches merged, three more bugs fixed by others from my reproducers, 29 changes still open.",
    highlights: [
      { value: "20", label: "patches merged", note: "7 in LLVM, 7 in Triton, 6 in PyTorch" },
      { value: "3", label: "bugs fixed by others", note: "reported with a reproducer" },
      { value: "29", label: "still open", note: "7 are backports to Triton 3.8" },
    ],
    technologies: ["C++", "MLIR", "LLVM", "OpenAI Triton", "CUDA", "Compilers"],
    period: "2026",
    category: "systems",
    featured: true,
    links: [
      { label: "Triton PRs", href: "https://github.com/triton-lang/triton/pulls?q=is%3Apr+author%3Aalepot55" },
      { label: "LLVM PRs", href: "https://github.com/llvm/llvm-project/pulls?q=is%3Apr+author%3Aalepot55" },
      { label: "PyTorch PRs", href: "https://github.com/pytorch/pytorch/pulls?q=is%3Apr+author%3Aalepot55" },
    ],
  },
]
