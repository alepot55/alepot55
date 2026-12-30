import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "slam-gaussian-splatting",
  label: "SplatSLAM",
  title: "SplatSLAM",
  meta: "2024",
  summary: "Bachelor's thesis: rooms rebuilt from ordinary video",
  brief:
    "This Sapienza bachelor's thesis rebuilds rooms from ordinary video, with no depth sensor, as a cloud of small coloured blobs called 3D Gaussians. Every frame of this clip is rendered from that cloud, from viewpoints where the camera never was. Another engineer's live SLAM system is now built on it.",
  description:
    "This Sapienza bachelor's thesis rebuilds rooms from ordinary video, with no depth sensor, as a cloud of small coloured blobs called 3D Gaussians. It builds the map and does not track the camera: the camera positions are given to it. Every frame of this clip is rendered from that cloud, from viewpoints where the camera never was. Another engineer's live SLAM system is now built on it.",
  tools: ["Python", "PyTorch", "Nerfstudio", "CUDA"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/SplatSLAM" },
    { label: "RGBD-3DGS-SLAM, built on it", href: "https://github.com/jagennath-hari/RGBD-3DGS-SLAM" },
  ],
}

export default facts
