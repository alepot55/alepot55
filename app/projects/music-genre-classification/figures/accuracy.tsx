import { Bars, percent } from "@/components/figures/bars"

/** Test accuracy on the 2,000 held-out clips. */
export function Networks() {
  return (
    <Bars
      label="Test accuracy of four networks"
      top={100}
      bars={[percent("U-Net encoder, with augmentation", 82.3, "bg-out"), percent("U-Net encoder", 81.8), percent("Residual blocks with attention", 79.8), percent("Small VGG", 75.2)]}
    />
  )
}

export function Datasets() {
  return (
    <Bars
      label="Accuracy on three more datasets"
      top={100}
      bars={[percent("Tabla rhythms, 57 clips", 96.5, "bg-out"), percent("Indian classical music", 72.2, "bg-out"), percent("FMA Small, 8 genres, from zero", 41.1)]}
    />
  )
}
