import { Bars } from "@/components/figures/bars"
import data from "@/data/figures/tracking.json"

/**
 * How far off the camera is, as a mean over five videos: docs/tracking.md of SplatSLAM, 31 December 2026, five runs of each video. The
 * numbers of the other systems are the ones of their papers.
 */
export function Errors() {
  const top = Math.max(...data.systems.map((s) => s.error))
  return (
    <>
      <p className="narrow mb-4 text-note text-mute">Centimetres between the camera and where it is placed</p>
      <Bars
        label="Average error of the camera in centimetres, on five videos"
        top={top}
        bars={data.systems.map((s) => ({
          name: s.gaussians ? s.name : `${s.name}, no Gaussians`,
          value: s.error,
          text: s.error.toFixed(1),
          tone: s.name === "SplatSLAM" ? "bg-out" : s.gaussians ? undefined : "bg-rest",
        }))}
      >
        Average over the five videos of the TUM RGB-D dataset that papers on Gaussian SLAM use. The other numbers come from published papers.
      </Bars>
    </>
  )
}
