## Two usual outputs, points and meshes, and neither looks like the room

A camera can find its place in a cloud of points or in a mesh, but nobody would mistake either for a photograph. 3D Gaussian Splatting renders like one, and in 2024 it was mostly a method for photos taken in advance. I built on `splatfacto`, the version that ships with Nerfstudio.

## Four properties per Gaussian, fitted to the video

Each Gaussian has a position, a shape, a colour that depends on the viewpoint, and an opacity. The map is rendered from the camera's position, compared with the real frame, and corrected where they differ. New Gaussians appear where the map is too coarse.

## A window of 10 frames at a time

Instead of all the images at once, training works on the last ten frames and on earlier ones that see the same surfaces. Camera positions start from COLMAP or from the phone's own tracking, and are refined together with the map. It does not run in real time.

## Three rooms, and no error metric

I filmed a room, a kitchen and a living room, the one in the clip. I judged the results by looking at the renders, so there is no number here to compare with other methods. It is also where I first ran into the limits of GPU kernels, which became most of my work since.
