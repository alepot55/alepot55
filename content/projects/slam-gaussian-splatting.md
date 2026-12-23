## 3D Gaussians render closer to a photo than points or meshes

A camera can find its place in a cloud of points or in a mesh, but neither looks like a photograph. 3D Gaussian Splatting renders like one, and in 2024 it was mostly a method for photos taken in advance. I built on `splatfacto`, the version that ships with Nerfstudio.

## Four properties per Gaussian, fitted to the video

::figure splats

Each Gaussian has a position, a shape, a colour that depends on the viewpoint, and an opacity. The map is rendered from the camera's position, compared with the real frame, and corrected where they differ. New Gaussians appear where the map is too coarse.

## Three rooms, judged by eye

The camera positions come from COLMAP or from the phone's own tracking, and stay as they are. Training takes the frames in random order, so all of the video has to be there before it starts, and none of it runs in real time. I filmed a living room, a room and a kitchen: there are no numbers to compare with other methods.
