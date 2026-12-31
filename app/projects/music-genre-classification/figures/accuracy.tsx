import { Bars, percent } from "@/components/figures/bars"
import { By } from "@/components/figures/by"
import data from "@/data/figures/artists.json"

/** clips of 100 that a network gets wrong, from its accuracy on the 2,000 held-out clips */
const wrong = (name: string, accuracy: number, tone?: string) => {
  const value = 100 - accuracy
  return { name, value, text: value.toFixed(1), tone }
}

/** Four networks by what they get wrong: what they get right is nearly the same length for all of them. */
export function Networks() {
  return (
    <>
      <p className="narrow mb-4 text-note text-mute">Clips of 100 that the network gets wrong</p>
      <Bars
        label="Clips of 100 that each of four networks gets wrong"
        top={100}
        bars={[wrong("U-Net encoder, with augmentation", 82.3, "bg-out"), wrong("U-Net encoder", 81.8), wrong("Residual blocks with attention", 79.8), wrong("Small VGG", 75.2)]}
      />
    </>
  )
}

export function Datasets() {
  return (
    <Bars
      label="Accuracy on three more datasets"
      top={100}
      bars={[percent("Tabla rhythms, 57 clips", 96.5, "bg-out"), percent("Indian classical music", 72.2, "bg-out"), percent("FMA Small, 8 genres", 41.1)]}
    >
      Green is the network that had learned GTZAN first, <By day="black" night="white" /> a smaller one that started from zero.
    </Bars>
  )
}

/** Six pretrained models on 290 clips, by artists who are not in the training: results/test.json of the repository, 31 December 2026. */
export function Pretrained() {
  return (
    <Bars label="Clips of 100 that each of six pretrained models gets right" top={100} bars={data.models.map((m, i) => percent(m.name, m.right, i ? undefined : "bg-out"))}>
      Clips named right, of 290 by artists who are not in the training.
    </Bars>
  )
}
