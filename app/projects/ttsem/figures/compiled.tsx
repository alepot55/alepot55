import { Key } from "@/components/figures/controls"
import { Field, type Segment } from "@/components/figures/field"

const agree = (n: number): Segment => ({ n, className: "fill-out" })
const differ = (n: number): Segment => ({ n, className: "fill-ink" })

/** ttsem and an RTX 4070 on programs through torch.compile, by what the GPU did: docs/EVIDENCE.md of ttsem. A square is as large in both fields of a test. */
const TESTS = [
  {
    name: "Programs drawn at random",
    rows: 3,
    fields: [
      { gpu: "Wrong on the GPU", ttsem: "74 of 88 caught", segments: [agree(74), differ(14)] },
      { gpu: "Right on the GPU", ttsem: "50 flagged by mistake", segments: [differ(50)] },
    ],
  },
  {
    name: "Programs of the kinds ttsem was tuned on",
    rows: 24,
    fields: [
      { gpu: "Wrong on the GPU", ttsem: "all 856 caught", segments: [agree(856)] },
      { gpu: "Right on the GPU", ttsem: "90 of 2,436 flagged, not confirmed", segments: [differ(90), agree(2346)] },
    ],
  },
]

export function Compiled() {
  return (
    <div className="narrow text-note">
      <Key items={[["bg-out", "ttsem and the GPU agree"], ["bg-ink", "they do not"]]} />
      {TESTS.map(({ name, rows, fields }) => {
        const columns = fields.map((f) => Math.ceil(f.segments.reduce((sum, s) => sum + s.n, 0) / rows))
        return (
          <div key={name} className="mt-6">
            <p className="border-t border-line pt-2 font-semibold">{name}</p>
            {fields.map((f, i) => (
              <div key={f.gpu} className="mt-3">
                <p className="mb-1.5">
                  {f.gpu}: <span className="font-semibold">{f.ttsem}</span>
                </p>
                <div style={{ width: `${(columns[i] / Math.max(...columns)) * 100}%` }}>
                  <Field rows={rows} label={`${name}. ${f.gpu}: ${f.ttsem}.`} segments={f.segments} />
                </div>
              </div>
            ))}
          </div>
        )
      })}
      <p className="mt-4 text-mute">One square is one program, drawn larger in the first test, which has fewer. The random ones that were right and not flagged are not drawn, because their number is not published.</p>
    </div>
  )
}
