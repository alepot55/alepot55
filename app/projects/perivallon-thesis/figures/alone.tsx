import { Bars, percent } from "@/components/figures/bars"

/** The head trained alone, beside the classifier and the same head with the teacher. */
export function Alone() {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      {[
        { image: "60 cm", alone: 10, base: 57, taught: 79 },
        { image: "120 cm", alone: 23, base: 28, taught: 66 },
      ].map((r) => (
        <div key={r.image}>
          <p className="narrow mb-3 text-note font-semibold">{r.image} images</p>
          <Bars
            label={`Objects found at ${r.image}`}
            top={100}
            bars={[percent("The head without the teacher", r.alone), percent("Baseline classifier", r.base), percent("The head with the teacher", r.taught, "bg-out")]}
          />
        </div>
      ))}
    </div>
  )
}
