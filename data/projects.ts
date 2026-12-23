import type { Project } from "@/lib/types"

export const projects: Project[] = [
  {
    id: "gpufsm",
    title: "Finite automata on the GPU",
    summary: "One automaton in 4 GPU languages, a paper at IEEE HPEC 2026",
    brief:
      "One automaton, which looks for patterns in a text, in four GPU languages on an RTX 4070. OpenAI's Triton, at its default settings, takes 6 to 8 times as long as CUDA. The paper is at IEEE HPEC 2026. My later compiler pass lets each thread leave a loop on its own.",
    description:
      "A finite automaton looks for many patterns in a text at once. I wrote the same one in four GPU languages. In CUDA and NVIDIA Warp the code is for one thread, in Gluon and OpenAI's Triton for a tile, which groups of 32 lanes run together. The measurements are in my paper at IEEE HPEC 2026, and my later compiler pass lets each lane leave a loop on its own.",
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
    brief:
      "Every pull request since June 2026, one line each. PyTorch's bot closes the ones it lands. Most fix bugs found by fuzzers, by my interpreter ttsem or by an audit of the compiler, and most add a test that fails without the fix. Other people fixed nine more bugs from my reports.",
    description:
      "Most of these fix bugs found by fuzzers, by my interpreter ttsem or by an audit of the compiler, and most add a test that fails without the fix. Since June 2026, 21 patches have landed: seven in LLVM, seven in Triton and seven in PyTorch. Another 29 are open, seven of them backports to Triton 3.8. Other people fixed nine more bugs from my reports.",
    technologies: ["C++", "MLIR", "LLVM", "OpenAI Triton", "PyTorch", "Python"],
    period: "2026",
    links: [
      { label: "Merged in LLVM", href: "https://github.com/llvm/llvm-project/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged" },
      { label: "in Triton", href: "https://github.com/triton-lang/triton/pulls?q=is%3Apr+author%3Aalepot55+is%3Amerged" },
      { label: "in PyTorch", href: "https://github.com/pytorch/pytorch/commits/main/?author=alepot55" },
    ],
  },
  {
    id: "torch-compile-bug",
    title: "One wrong answer from torch.compile",
    summary: "A line torch.compile got wrong, fixed 30 hours after the report",
    brief:
      "This line moves every row of a tensor down by one. On a CPU, torch.compile filled the tensor with its first row. On a GPU a few numbers were wrong, different ones at each run, and only in large tensors. I found it with a fuzzer, and the fix was merged 30 hours after my report.",
    description:
      "This line moves every row of a tensor down by one. On a CPU, torch.compile filled the tensor with its first row. On a GPU a small tensor came out right, and a large one had a few wrong numbers, different ones at each run. I found it with a fuzzer in September 2026, and the fix was merged 30 hours after my report.",
    technologies: ["PyTorch", "OpenAI Triton", "Python"],
    period: "September 2026",
    links: [
      { label: "Report", href: "https://github.com/pytorch/pytorch/issues/197829" },
      { label: "Fix", href: "https://github.com/pytorch/pytorch/pull/198010" },
    ],
  },
  {
    id: "ttsem",
    title: "ttsem: test Triton kernels without a GPU",
    summary: "14,235 kernel launches checked against a GPU, on PyPI",
    brief:
      "It runs a Triton kernel on a CPU and names the source line that reads past a tensor or races with another program. One cell is one launch in Triton's core test file, compared with an RTX PRO 6000. I also developed against that file.",
    description:
      "ttsem compiles a Triton kernel with Triton's own frontend, then interprets the resulting MLIR on a CPU, one operation at a time. It names the source line that reads past a tensor or races with another program, and the compiler pass that changed what a kernel computes. The figure is every launch in Triton's core test file, which I also developed against, compared with what an RTX PRO 6000 returned.",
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
    summary: "A decoder that reads 64 of 65,536 features, in 1.3 ms",
    brief:
      "A sparse autoencoder with 65,536 features uses 64 of them per token. This Triton kernel reads only those: on an RTX 4070 the decoder takes 1.3 milliseconds, against 18.0 for the dense one in PyTorch. With the encoder, still in PyTorch, the total goes from 40.9 to 23.0.",
    description:
      "A sparse autoencoder with 65,536 features uses 64 of them per token. A dense decoder multiplies through all of them, while this Triton kernel gathers the 64. On an RTX 4070 the decoder's forward pass takes 1.3 milliseconds, against 18.0 for the dense one in PyTorch. The encoder is still PyTorch, so the two together go from 40.9 to 23.0.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-sae" }],
  },
  {
    id: "flash-reasoning",
    title: "Flash-Reasoning",
    summary: "Cache of 256 branches cut from 540,672 tokens to 18,432",
    brief:
      "256 branches of one prompt point at a single copy of it, and the cache goes from 540,672 tokens to 18,432. Green is the memory saved, drawn to scale.",
    description:
      "If each of 256 branches keeps its own cache, the prompt they share is stored 256 times. Here the branches point at one copy, and the cache goes from 540,672 tokens to 18,432. The green area is the memory saved, drawn to scale.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-reasoning" }],
  },
  {
    id: "pvsite",
    title: "pvsite: where a solar plant may go",
    summary: "677,534 parcels of one province read, 45,728 ranked",
    brief:
      "Italian law opens only certain land to ground-mounted solar. pvsite checks every parcel of the land registry against it. In the province of Viterbo 677,534 parcels go in and 45,728 come out ranked.",
    description:
      "Italian law opens only certain land to ground-mounted solar. pvsite, built for a renewable energy developer, checks every parcel of the land registry against it. In the province of Viterbo 677,534 parcels go in, 45,728 come out ranked, and 611 are big enough for a plant on their own. The developer opens the map in a browser, with a report for each parcel.",
    technologies: ["Python", "GeoPandas", "Shapely", "DuckDB", "FastAPI", "TypeScript", "MapLibre GL", "Docker"],
    role: "Independent work, for a renewable energy developer",
    note: "Private code, delivered to the client",
  },
  {
    id: "energy-forecast",
    title: "Energy Forecast IT",
    summary: "Power prices for the 7 Italian zones, 96 hours ahead, every day",
    brief:
      "Every day it forecasts the next 96 hours of power prices in seven zones. Green is the share of error removed one hour ahead, compared with repeating the price of a week before. One hour ahead is the easiest test, because the auction of the day before has already fixed the price.",
    description:
      "Electricity in Italy has a different price in each of seven zones, so each has its own model, and every day the system forecasts the next 96 hours. The map shows the easiest test, one hour ahead, when the auction of the day before has already fixed the price. The green part of a zone is the share of error the model removes, compared with repeating the price of a week before.",
    technologies: ["Python", "LightGBM", "TimescaleDB", "FastAPI", "Celery", "React", "Docker"],
    role: "Independent work, for a renewable energy developer",
    note: "Private code, delivered to the client",
  },
  {
    id: "perivallon-thesis",
    title: "Finding landfills in a satellite image",
    summary: "Master's thesis: objects found go from 28 to 66 percent",
    brief:
      "My master's thesis. At 120 cm per pixel, a classifier points at cells 38 metres wide, and a typical heap of waste is 7.5 metres. Trained next to a teacher that sees 30 cm images, it puts 66 percent of the objects in the hottest tenth of its map, up from 28. Only training uses the teacher.",
    description:
      "My master's thesis. At 120 cm per pixel, one cell of a classifier's map covers 38 metres of ground, and a typical heap of waste is 7.5 metres wide. I trained the classifier next to a teacher that sees the same scene at 30 cm. Afterwards, from the coarse image alone, the hottest tenth of its map holds 66 percent of the objects, up from 28.",
    technologies: ["Python", "PyTorch", "Swin Transformer", "Knowledge Distillation", "Remote Sensing"],
    period: "2026",
    note: "Private code",
  },
  {
    id: "slam-gaussian-splatting",
    title: "SplatSLAM",
    summary: "An apartment rebuilt from RGB video, bachelor's thesis, 2024",
    brief:
      "My bachelor's thesis at Sapienza rebuilds rooms from ordinary video as a cloud of 3D Gaussians, with no depth sensor. Every frame of this clip is rendered from that map, from viewpoints where the camera never was.",
    description:
      "My bachelor's thesis at Sapienza rebuilds rooms from ordinary video as a cloud of 3D Gaussians, with no depth sensor. Every frame of this clip is rendered from that map, from viewpoints where the camera never was.",
    technologies: ["Python", "PyTorch", "Nerfstudio", "CUDA"],
    period: "2024",
    links: [{ label: "Source", href: "https://github.com/alepot55/SplatSLAM" }],
  },
  {
    id: "atlas-mm",
    title: "atlas-mm: two market makers in a simulator",
    summary: "An order book at 134,000 orders per second, 2 market makers",
    brief:
      "An order book simulator and two agents that quote into it: one follows the formula of Avellaneda and Stoikov, the other learned with PPO. The lines are the units each one holds during one run. Both lose money.",
    description:
      "A limit order book simulator and two agents that quote into it: one follows the formula of Avellaneda and Stoikov, the other learned with PPO. The lines are what each one holds over the same run. The formula falls to -38, comes back and ends at -51. PPO moves between -53 and 10, and both lose money.",
    technologies: ["Python", "Z3 SMT Solver", "Gymnasium", "Stable-Baselines3"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/atlas-mm" }],
  },
  {
    id: "agentrial",
    title: "agentrial: test an AI agent more than once",
    summary: "Confidence intervals for AI agents, 450 tests, on PyPI",
    brief:
      "It runs each test of an AI agent more than once and gives a 95 percent interval for the pass rate. Move the slider: after 3 trials 247 x 18 has passed every time, after 20 it has failed six times, because the model wrote 4,446 and the test expected 4446.",
    description:
      "agentrial runs every test of an AI agent more than once and reports a 95 percent confidence interval for its pass rate. In this recorded run, after 3 trials 247 x 18 has passed every time and the price with tax has failed once. After 20 trials 247 x 18 has failed six times, because the model wrote 4,446 and the test expected 4446.",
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
    brief:
      "COBOL and Java round money differently, so a translated program can be one cent off. This tool looks for an input where the two disagree, first with the Z3 solver, then by sampling. The squares are its 42 test pairs.",
    description:
      "COBOL and Java round money differently, so a translated program can be one cent off. This tool translates one COBOL statement to Java with a language model, then looks for an input where the two disagree, first with the Z3 solver and then, if Z3 runs out of time, by random sampling. The figure tries one product on 10,000 amounts: move the rate, or pick an amount.",
    technologies: ["Python", "Z3 SMT Solver", "LLM APIs", "Formal Verification"],
    period: "2026",
    links: [
      { label: "Source", href: "https://github.com/alepot55/verify-cbl" },
      { label: "Video", href: "https://youtu.be/2Tv3cGaI6PM" },
    ],
  },
  {
    id: "music-genre-classification",
    title: "Naming the genre of a song",
    summary: "82.3 percent on GTZAN with whole songs held out",
    brief:
      "A network names the genre of 82.3 percent of 2,000 clips, all from held-out songs. It gets all 200 classical clips right and only 114 of the 200 rock clips, which it takes most often for country.",
    description:
      "A network trained on GTZAN names the genre of 82.3 percent of 2,000 clips, all from held-out songs. It gets all 200 classical clips right and only 114 of the 200 rock clips, which it takes most often for country.",
    technologies: ["Python", "TensorFlow", "Keras", "Scikit-learn"],
    period: "2025",
    links: [{ label: "Source", href: "https://github.com/alepot55/MGC-GTZAN" }],
  },
  {
    id: "chessboard-js",
    title: "Chessboard.js",
    summary: "A chess board for the web, on npm since 2024",
    brief:
      "A chess board for web pages: it refuses an illegal move and recognises checkmate. This is the published package, and you can play a move.",
    description:
      "A chess board for web pages: it refuses an illegal move and recognises checkmate. This is the published package, and you can play a move.",
    technologies: ["JavaScript", "npm", "Rollup", "Jest"],
    period: "2024 to 2026",
    links: [
      { label: "Source", href: "https://github.com/alepot55/Chessboard.js" },
      { label: "npm", href: "https://www.npmjs.com/package/@alepot55/chessboardjs" },
    ],
  },
  {
    id: "foodwise",
    title: "Foodwise",
    summary: "An app against food waste, Huawei Tech4Good finalist 2024",
    brief:
      "An app that tracks what is in the kitchen and suggests what to cook before it expires. I led the team that won Huawei's Tech4Good in Italy in 2024 and went to the global finals in China.",
    description:
      "An app that keeps track of what is in the kitchen and when it expires, and suggests what to cook with it. I led the team that took it to Huawei's Tech4Good in 2024: we won in Italy and went to the global finals in China. The prototype runs on sample data.",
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
    brief:
      "It turned the text of a book into a summary and a map of its ideas, and was my first full product built on a language model. Only the first page is still online.",
    description:
      "It turned the text of a book into a summary and a map of its ideas, and was my first full product built on a language model. Only the first page is still online.",
    technologies: ["React", "TypeScript", "PostgreSQL", "Python", "FastAPI", "GCP", "Docker", "LLM APIs"],
    period: "2024",
    links: [{ label: "Site", href: "https://concepthub-chi.vercel.app/" }],
  },
]
