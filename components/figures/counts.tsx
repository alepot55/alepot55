import { Field } from "@/components/figures/field"

/** 800 hours, one square each. */
export function Hours() {
  return (
    <Field
      segments={[{ n: 800, className: "fill-out" }]}
      rows={25}
      gap={0.16}
      label="800 squares, one for each hour taught since February 2022"
    />
  )
}

/** 193 teams in the order they finished. */
export function Teams() {
  return (
    <div>
      <div
        className="flex h-16 items-end gap-[1px] sm:h-20 sm:gap-[2px]"
        role="img"
        aria-label="193 teams in the order they finished, the third marked"
      >
        {Array.from({ length: 193 }, (_, i) => (
          <span key={i} className={`flex-1 ${i === 2 ? "h-full bg-out" : "h-1/2 bg-line"}`} />
        ))}
      </div>
    </div>
  )
}
