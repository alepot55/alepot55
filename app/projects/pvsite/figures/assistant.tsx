import { Ask } from "./ask"
import { QUESTIONS, TOOLS, TOWNS } from "./questions"

/**
 * The assistant, to try on the public map of Viterbo: what its 35 tools touch, and which of them a question takes. It is a
 * reconstruction. The steps are in questions.ts, and nothing is asked to a model.
 */
export function Assistant() {
  return (
    <>
      <Ask tools={TOOLS} questions={QUESTIONS} towns={TOWNS} />
      <p className="narrow mt-3 text-note text-mute">A reconstruction on the public map: no model runs here. The client asks in its own words, about single parcels.</p>
    </>
  )
}
