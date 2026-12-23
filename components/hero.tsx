import { Contact } from "@/components/contact"
import { Landed } from "@/components/figures/landed"
import landed from "@/data/figures/landed.json"

/** Who, now, and the four facts a reader checks first. Each row goes to its proof further down. */
const FACTS = [
  { label: "Work", text: "AI systems for enterprise clients, four since April 2026", href: "#experience" },
  { label: "Open source", text: `${landed.length} patches landed in LLVM, Triton and PyTorch`, href: "#upstream-compilers" },
  { label: "Paper", text: "Automata on the GPU, IEEE HPEC 2026, only author", href: "#gpufsm" },
  { label: "Degree", text: "MSc, Politecnico di Milano, 110/110", href: "#education" },
]

export function Hero() {
  return (
    <div className="pt-1 lg:pt-5">
      <div className="grid gap-x-10 gap-y-5 md:gap-y-7 lg:grid-cols-2 lg:items-end">
        <h1 id="name" className="text-page">
          Alessandro Potenza<span className="sr-only">, </span>
          <span className="block text-mute max-md:mt-2 max-md:text-lead max-md:leading-tight">Forward Deployed AI Engineer, BCG&nbsp;X, Milan</span>
        </h1>
        <dl className="text-note sm:text-body">
          {FACTS.map((f) => (
            <div key={f.label} className="grid grid-cols-[5.5rem_1fr] border-t border-line sm:grid-cols-[7.5rem_1fr]">
              <dt className="narrow py-2 text-mute md:py-2.5">{f.label}</dt>
              <dd>
                <a href={f.href} className="group flex items-baseline justify-between gap-x-4 py-2 leading-snug hover:text-out md:py-2.5">
                  <span className="text-balance">{f.text}</span>
                  <svg viewBox="0 0 10 12" className="h-3 w-2.5 shrink-0 text-mute group-hover:text-out" aria-hidden="true">
                    <path d="M5 0v11M1 7l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.25" />
                  </svg>
                </a>
              </dd>
            </div>
          ))}
          <div className="grid grid-cols-[5.5rem_1fr] items-center border-t border-line sm:grid-cols-[7.5rem_1fr] lg:hidden">
            <dt className="narrow text-mute">Contact</dt>
            <dd>
              <Contact className="gap-x-5" />
            </dd>
          </div>
        </dl>
      </div>
      <div className="mt-6 lg:mt-10">
        <h2 className="sr-only">Patches landed</h2>
        <Landed />
      </div>
    </div>
  )
}
