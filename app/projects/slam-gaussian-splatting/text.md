## The living room, to turn by hand

::figure room

The file of the map in the clip is not in the repository. This is a second map, rebuilt for this page from the second half of the clip, and it is coarser than the first. It turns as far as the camera of the clip did.

## 3D Gaussians look closer to a photo than points

::figure compare

A cloud of points or a mesh is enough to locate a camera, but neither looks like a photograph. 3D Gaussian Splatting does. In 2024 it was mostly a method for photos taken in advance. The code builds on `splatfacto`, the version that comes with Nerfstudio.

## How the cloud is fitted to the video

::figure splats

Each Gaussian has a position, a shape, an opacity, and a colour that depends on the viewpoint. The cloud is rendered from the camera's position and compared with the real frame. It is corrected where they differ, and gets new Gaussians where it is too coarse.

## What is different from splatfacto

This version trains for 60,000 steps instead of 30,000. Gaussians are added and removed less often. Their positions start with a learning rate (the size of each correction) ten times lower. A new test measures how much two views overlap, to leave out frames that show nothing new. At its default setting it leaves out none.

## Three rooms, judged by eye

It was tried on three rooms filmed for the thesis, among them a living room and a kitchen. The results were judged by eye, with no measure. Despite its name, the code does not track the camera. The positions come from the phone, or from COLMAP, a program that works them out from the images.
