"use client"

import { useState } from "react"
import { Choice } from "@/components/figures/controls"

const PLACE = { road: "Along a motorway", quarry: "In a closed quarry", else: "Anywhere else" }
const COVER = { free: "No restriction", landscape: "Landscape restriction", park: "Park" }
const SLIDE = { low: "No high risk", high: "High risk", off: "Offline" }
type Place = keyof typeof PLACE
type Cover = keyof typeof COVER
type Slide = keyof typeof SLIDE

const list = (o: Record<string, string>) => Object.entries(o) as [never, string][]

/** the rules of the write-up, in the order pvsite applies them */
function judge(place: Place, cover: Cover, slide: Slide): { step: 0 | 1 | 2; state: string; why: string } {
  if (place === "else") return { step: 0, state: "Out", why: "The law opens no category for it, and the constraints are not checked." }
  if (cover === "park") return { step: 1, state: "Excluded", why: "It lies in a park." }
  if (slide === "high") return { step: 1, state: "Excluded", why: "It is at high risk of landslide." }
  const score = cover === "landscape" ? "A longer procedure, so a lower score." : "No constraint takes anything off its score."
  return slide === "off"
    ? { step: 2, state: "To verify", why: `${score} The list names the missing layer: the landslide map.` }
    : { step: 2, state: "Ranked", why: score }
}

/** what lets a parcel through is said where it goes through */
const passed = (step: number, place: Place) => (step === 0 ? `Passed: ${PLACE[place].toLowerCase()}` : "Passed")

const STEPS = ["The law", "The constraints", "The list"]
const TONE = ["bg-ink text-paper", "bg-ink text-paper", "bg-out text-paper"]

/** A made-up parcel, and how far the rules of pvsite let it go. */
export function Parcel() {
  const [place, setPlace] = useState<Place>("road")
  const [cover, setCover] = useState<Cover>("park")
  const [slide, setSlide] = useState<Slide>("low")
  const { step, state, why } = judge(place, cover, slide)
  return (
    <div>
      <ol role="list" className="narrow grid grid-cols-3 gap-[3px]">
        {STEPS.map((name, i) => (
          <li key={name} className={`flex h-32 flex-col justify-between p-2.5 lg:h-40 lg:p-4 ${i === step ? TONE[i] : i < step ? "bg-field" : "border border-line text-mute"}`}>
            <span className="text-note leading-tight">{name}</span>
            <span className={i === step ? "text-lead font-semibold leading-none lg:text-section" : "text-note leading-tight"}>{i === step ? state : i < step ? passed(i, place) : ""}</span>
          </li>
        ))}
      </ol>
      <p className="narrow mt-3 min-h-[3em] text-note lg:min-h-0" aria-live="polite" aria-atomic="true">
        {why}
      </p>
      <div className="mt-4 grid gap-4 lg:mt-6">
        <Row name="Where it is">
          <Choice label="Where the parcel is" value={place} onChange={setPlace} options={list(PLACE)} />
        </Row>
        <Row name="What covers it">
          <Choice label="What covers the parcel" value={cover} onChange={setCover} options={list(COVER)} />
        </Row>
        <Row name="Landslide map">
          <Choice label="What the landslide map says" value={slide} onChange={setSlide} options={list(SLIDE)} />
        </Row>
      </div>
      <p className="narrow mt-4 text-note text-mute">A made-up parcel, to try the rules with.</p>
    </div>
  )
}

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5 lg:grid-cols-[8rem_minmax(0,1fr)] lg:items-center">
      <p className="narrow text-note text-mute">{name}</p>
      <div className="lg:[&_.control]:w-full lg:[&_.control]:max-w-[34rem]">{children}</div>
    </div>
  )
}
