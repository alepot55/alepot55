## 3D Gaussians render closer to a photo than points or meshes

::figure compare

A cloud of points or a mesh is enough for a camera to find its place, and neither looks like a photograph. 3D Gaussian Splatting does, and in 2024 it was mostly a method for photos taken in advance. I built on `splatfacto`, the version that ships with Nerfstudio.

## Four properties per Gaussian, fitted to the video

::figure splats

Each Gaussian has a position, a shape, a colour that depends on the viewpoint, and an opacity. The cloud is rendered from the camera's position, compared with the real frame, and corrected where they differ. New Gaussians are added where it is too coarse.

## Three rooms, judged by eye

I filmed a living room, a kitchen and a third room. The camera positions come from a program that works them out from the images (COLMAP), or from the phone's own tracking. There are no numbers to compare with other methods.
