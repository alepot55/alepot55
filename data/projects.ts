import type { Project } from "@/lib/types"

export const projects: Project[] = [
  {
    id: "gpufsm",
    title: "Finite automata on the GPU",
    summary: "One automaton in 4 GPU languages, a paper at IEEE HPEC 2026",
    brief:
      "A finite automaton looks for a list of patterns in a text. I timed one in four GPU languages on an RTX 4070: OpenAI's Triton, at its defaults, takes 6 to 8 times as long as NVIDIA's CUDA. The paper is at IEEE HPEC 2026. My later compiler pass lets each thread leave a loop on its own.",
    description:
      "A finite automaton looks for a whole list of patterns in a text at once. I timed the same one in four GPU languages. In CUDA and NVIDIA Warp the code is for one thread. In Gluon and OpenAI's Triton it is for a tile, a block of data that groups of 32 threads, called lanes, work through together. The measurements are in my paper at IEEE HPEC 2026, and my later compiler pass lets each lane leave a loop on its own.",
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
      "LLVM, Triton and PyTorch turn code into programs for processors and GPUs. Since June 2026, 21 of my patches have landed in them. One line is one patch. Most fix bugs found by random test programs, by my interpreter ttsem or by an audit of the compiler. Other people fixed nine more bugs from my reports.",
    description:
      "LLVM, Triton and PyTorch turn code into programs for processors and GPUs. Since June 2026, 21 of my patches have landed in them, seven in each, and another 29 are open, seven of them to bring existing fixes into the Triton 3.8 release. Most fix bugs found by random test programs, by my interpreter ttsem or by an audit of the compiler, and most add a test that fails without the fix. Other people fixed nine more bugs from my reports.",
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
      "This line moves every row of a tensor down by one. torch.compile, which makes PyTorch faster, got it wrong and raised no error. On one CPU thread every row became the first. On a GPU up to 2.2 percent of numbers were wrong, a different count at each run. My fix was merged 30 hours after my report.",
    description:
      "torch.compile should make a PyTorch program faster and leave its results alone. This line moves every row of a tensor down by one, and it came out wrong with no error. On one CPU thread every row became a copy of the first. On a GPU up to 2.2 percent of the numbers were wrong, a different count at each run, and only in large tensors. I reported it in September 2026, and my fix was merged 30 hours later.",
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
    summary: "Runs GPU programs on a CPU, 14,235 launches checked against a GPU",
    brief:
      "ttsem runs a Triton kernel, a GPU program, on a CPU. It names the source line that touches memory outside a tensor, or memory another thread is writing. On 14,032 of 14,235 launches in Triton's core test file it agrees with an RTX PRO 6000. I used that file while writing ttsem, so the test is not independent.",
    description:
      "ttsem runs a Triton kernel, a program for the GPU, on an ordinary CPU, one operation at a time. It names the source line that touches memory outside a tensor, or memory another thread is writing, and the step of the compiler that changed what a kernel computes. In the figure one line writes 24 numbers past the end of a vector. On 14,032 of 14,235 launches in Triton's core test file ttsem agrees with an RTX PRO 6000. I used that file while writing ttsem, so the test is not independent.",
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
      "A sparse autoencoder describes each token of a language model with 64 features out of 65,536, so that people can study it. This Triton kernel reads only those 64: on an RTX 4070 the decoder takes 1.3 milliseconds, against 18.0 for a dense one in PyTorch. The sum with the encoder, still PyTorch, goes from 40.9 to 23.0.",
    description:
      "A sparse autoencoder describes each token of a language model with 64 features out of 65,536, so that people can study the model. A dense decoder multiplies through all of them, and this Triton kernel reads only the 64. On an RTX 4070 the decoder's forward pass takes 1.3 milliseconds, against 18.0 for the dense one in PyTorch. The encoder is still PyTorch. The two times add up to 40.9 before and 23.0 after. There is no separate time for the whole pass.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-sae" }],
  },
  {
    id: "flash-reasoning",
    title: "Flash-Reasoning",
    summary: "256 continuations of a prompt in 18,432 tokens instead of 540,672",
    brief:
      "A language model that explores 256 continuations of one prompt can keep 256 copies of it in memory. This Triton kernel reads one shared copy, and the cache goes from 540,672 tokens to 18,432. Green is the memory saved, drawn to scale.",
    description:
      "A language model that explores 256 continuations of one prompt can keep 256 copies of it in memory. This Triton kernel reads one shared copy, and the cache goes from 540,672 tokens to 18,432. The green area is the memory saved, drawn to scale.",
    technologies: ["OpenAI Triton", "CUDA", "PyTorch", "Python"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/flash-reasoning" }],
  },
  {
    id: "pvsite",
    title: "pvsite: where a solar plant may go",
    summary: "Finds land for solar plants: 677,534 parcels read, 45,728 ranked",
    brief:
      "I built pvsite for a renewable energy developer looking for land. It checks every parcel of a province against the law on solar plants and ranks what is left. An assistant searches it and moves the map. pvsite lists all 4 parcels of a site the client had approved, and none of 13 it had rejected.",
    description:
      "I built pvsite for a renewable energy developer looking for land. Italian law opens only certain land to ground-mounted solar. pvsite checks every parcel of a province against it, ranks what is left, and shows it on a map in the browser, with a report for each parcel. In the province of Viterbo 677,534 parcels go in and 45,728 come out.",
    technologies: ["Python", "GeoPandas", "Shapely", "DuckDB", "FastAPI", "LLM APIs", "TypeScript", "MapLibre GL", "Docker"],
    role: "Independent work, for a renewable energy developer",
    note: "Private code, delivered to the client",
  },
  {
    id: "energy-forecast",
    title: "Energy Forecast IT",
    summary: "Power prices for the 7 Italian zones, 96 hours ahead, every day",
    brief:
      "I built it for a renewable energy developer. Every day it forecasts 96 hours of power prices in Italy's seven zones. The figure is one hour ahead, the easiest test, because the auction of the day before has already fixed the price. The forecast beats yesterday's price in every zone only from the third day on.",
    description:
      "I built it for a renewable energy developer. Every day it forecasts the next 96 hours of power prices in Italy's seven zones, each with its own models. The map shows only the next hour, the easiest test, because the auction of the day before has already fixed the price. The green part of a zone is the share of error the model removes, compared with repeating the price of a week before.",
    technologies: ["Python", "LightGBM", "TimescaleDB", "FastAPI", "Celery", "React", "Docker"],
    role: "Independent work, for a renewable energy developer",
    note: "Private code, delivered to the client",
  },
  {
    id: "perivallon-thesis",
    title: "Finding landfills in a satellite image",
    summary: "Master's thesis: at 120 cm, objects found go from 28 to 66 percent",
    brief:
      "My master's thesis finds landfills in coarse satellite images, 120 cm per pixel. A classifier there points at squares 38 metres wide, and a typical heap of waste is 7.5. I trained it next to one that sees 30 cm images. The tenth of the image it marks most holds 66 percent of the objects, up from 28.",
    description:
      "My master's thesis finds illegal landfills in coarse satellite images, 120 cm per pixel. A classifier there points at squares 38 metres wide, and a typical heap of waste is 7.5. I trained it next to a second model that sees the same places at 30 cm. Afterwards, from the coarse image alone, the tenth of the image it marks most strongly holds 66 percent of the objects, up from 28.",
    technologies: ["Python", "PyTorch", "Swin Transformer", "Knowledge Distillation", "Remote Sensing"],
    period: "2026",
    note: "Private code",
  },
  {
    id: "slam-gaussian-splatting",
    title: "SplatSLAM",
    summary: "An apartment rebuilt from ordinary video, bachelor's thesis, 2024",
    brief:
      "My bachelor's thesis at Sapienza rebuilds rooms from ordinary video, with no depth sensor, as a cloud of small coloured blobs called 3D Gaussians. Every frame of this clip is rendered from that cloud, from viewpoints where the camera never was.",
    description:
      "My bachelor's thesis at Sapienza rebuilds rooms from ordinary video, with no depth sensor, as a cloud of small coloured blobs called 3D Gaussians. Every frame of this clip is rendered from that cloud, from viewpoints where the camera never was.",
    technologies: ["Python", "PyTorch", "Nerfstudio", "CUDA"],
    period: "2024",
    links: [{ label: "Source", href: "https://github.com/alepot55/SplatSLAM" }],
  },
  {
    id: "atlas-mm",
    title: "atlas-mm: two market makers in a simulator",
    summary: "A simulated exchange: 2 market makers, over 100,000 orders a second",
    brief:
      "A simulated exchange, and two programs that always offer to buy and to sell on it. One follows the formula of Avellaneda and Stoikov, the other learned by reinforcement (PPO). The lines are the units each holds during one run, where both lose money. The grey block is PPO buying 5 and selling them at the next step.",
    description:
      "A simulated exchange, and two programs that keep offering to buy and to sell on it. One follows the formula of Avellaneda and Stoikov, the other learned by reinforcement (PPO). The lines are the units each one holds during the same run. The formula falls to -41, comes back and ends at -51. The grey block is PPO buying 5 units and selling them at the next step. Then it falls to -30 and stops trading. In this run the formula loses 1.51 and PPO 37.67, where one unit costs about 100. PPO trained with another seed loses 0.02.",
    technologies: ["Python", "Z3 SMT Solver", "Gymnasium", "Stable-Baselines3"],
    period: "2026",
    links: [{ label: "Source", href: "https://github.com/alepot55/atlas-mm" }],
  },
  {
    id: "agentrial",
    title: "agentrial: test an AI agent more than once",
    summary: "Repeats every test of an AI agent and gives a 95 percent interval",
    brief:
      "An AI agent can pass a test once and fail it the next time. agentrial repeats each test and gives a 95 percent interval for the pass rate. Move the slider: after 3 trials 247 x 18 has passed every time, after 20 it has failed six times, because the model wrote 4,446 and the test expected 4446.",
    description:
      "An AI agent can pass a test once and fail it the next time. agentrial repeats each test and gives a 95 percent confidence interval for its pass rate. In this recorded run, after 3 trials 247 x 18 has passed every time and the price with tax has failed once. After 20 trials 247 x 18 has failed six times, because the model wrote 4,446 and the test expected 4446.",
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
    summary: "Finds cents lost from COBOL to Java, right on 42 of 42 pairs",
    brief:
      "When COBOL rounds to the nearest cent and its Java translation truncates, the program can be one cent off. This tool looks for an input where the two disagree, first with the Z3 solver, then by sampling. The squares are its 42 test pairs.",
    description:
      "When COBOL rounds to the nearest cent and its Java translation truncates, the program can be one cent off. This tool translates one COBOL statement to Java with a language model, then looks for an input where the two disagree: first with the Z3 solver, which can also prove that there is none, and then, if Z3 runs out of time, by random sampling. The figure tries one product on 10,000 amounts: move the rate, or pick an amount.",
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
    summary: "82.3 percent on GTZAN, on songs kept out of training",
    brief:
      "A network names the genre of 82.3 percent of 2,000 clips, all from songs kept out of its training. It gets all 200 classical clips right and only 114 of the 200 rock clips. The others it takes most often for country.",
    description:
      "A network trained on GTZAN, a set of 1,000 songs, names the genre of 82.3 percent of 2,000 clips, all from songs kept out of its training. It gets all 200 classical clips right and only 114 of the 200 rock clips. The others it takes most often for country.",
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
