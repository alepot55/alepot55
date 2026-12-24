## 3D Gaussians render closer to a photo than points or meshes

::figure compare

A cloud of points or a mesh is enough for a camera to find its place, and neither looks like a photograph. 3D Gaussian Splatting does, and in 2024 it was mostly a method for photos taken in advance. I built on `splatfacto`, the version that ships with Nerfstudio.

## Four properties per Gaussian, fitted to the video

::figure splats

Each Gaussian has a position, a shape, a colour that depends on the viewpoint, and an opacity. The cloud is rendered from the camera's position, compared with the real frame, and corrected where they differ. New Gaussians are added where it is too coarse.

## What I changed in splatfacto: 60,000 training steps instead of 30,000

Gaussians are added and removed less often, and their positions start with a learning rate ten times lower. I also wrote a test of how much two views overlap, which can leave out a frame that shows nothing new. At its default setting it leaves out none.

## Three rooms, judged by eye

I filmed a living room, a kitchen and a third room. The code does not track the camera, whatever its name says: the positions come from a program that works them out from the images (COLMAP), or from the phone.
