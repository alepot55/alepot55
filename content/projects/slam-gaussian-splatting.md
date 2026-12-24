## 3D Gaussians look closer to a photo than points

::figure compare

A cloud of points or a mesh is enough to locate a camera, but neither looks like a photograph. 3D Gaussian Splatting does. In 2024 it was mostly a method for photos taken in advance. I built on `splatfacto`, the version that comes with Nerfstudio.

## How the cloud is fitted to the video

::figure splats

Each Gaussian has a position, a shape, an opacity, and a colour that depends on the viewpoint. The cloud is rendered from the camera's position and compared with the real frame. It is corrected where they differ, and gets new Gaussians where it is too coarse.

## What I changed in splatfacto

My version trains for 60,000 steps instead of 30,000. Gaussians are added and removed less often. Their positions start with a learning rate (the size of each correction) ten times lower. I also wrote a test of how much two views overlap, to leave out frames that show nothing new. At its default setting it leaves out none.

## Three rooms, judged by eye

I filmed a living room, a kitchen and a third room. Despite its name, the code does not track the camera. The camera positions come from the phone, or from COLMAP, a program that works them out from the images.
