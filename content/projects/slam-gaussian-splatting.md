## 3D Gaussians render closer to a photo than points or meshes

A camera can find its place in a cloud of points or in a mesh, but neither looks like a photograph. 3D Gaussian Splatting renders like one, and in 2024 it was mostly a method for photos taken in advance. I built on `splatfacto`, the version that ships with Nerfstudio.

## Four properties per Gaussian, fitted to the video

::figure splats

Each Gaussian has a position, a shape, a colour that depends on the viewpoint, and an opacity. The map is rendered from the camera's position, compared with the real frame, and corrected where they differ. New Gaussians appear where the map is too coarse.

## One frame at a time, chosen against the last ten

A new frame enters training only if it overlaps less than 80 percent with each of the ten in the window, so the steps go to parts of the room not covered yet. Camera positions start from COLMAP or from the phone's own tracking, and are refined together with the map. It does not run in real time.

## Three rooms, judged by eye

I filmed a room, a kitchen and a living room, the one in the clip. There are no numbers to compare with other methods.
