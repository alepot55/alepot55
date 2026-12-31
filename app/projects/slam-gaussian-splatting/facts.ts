import type { Facts } from "@/lib/types"

const facts: Facts = {
  kind: "projects",
  id: "slam-gaussian-splatting",
  label: "SplatSLAM",
  title: "SplatSLAM",
  meta: "2024, camera tracking in 2026",
  summary: "Finds where a camera is in a room, and rebuilds the room",
  brief:
    "Follows a depth camera through a room and rebuilds the room as a cloud of small coloured blobs, called 3D Gaussians. The camera is 1.5 centimetres off on average, against 2.7 for the best published system with Gaussians. This clip is from the first version, a Sapienza bachelor's thesis, which worked from ordinary video.",
  description:
    "Follows a depth camera through a room and rebuilds the room as a cloud of small coloured blobs, called 3D Gaussians. On the five videos that papers use, the camera is 1.5 centimetres off on average, against 2.7 for the best of six published systems that use Gaussians. The first version, a Sapienza bachelor's thesis of 2024, rebuilt rooms from ordinary video with camera positions given to it. Every frame of this clip is rendered from its cloud, from viewpoints where the camera never was. Another engineer's live SLAM system is now built on it.",
  tools: ["Python", "PyTorch", "Nerfstudio", "CUDA"],
  links: [
    { label: "Source", href: "https://github.com/alepot55/SplatSLAM" },
    { label: "RGBD-3DGS-SLAM, built on it", href: "https://github.com/jagennath-hari/RGBD-3DGS-SLAM" },
  ],
}

export default facts
