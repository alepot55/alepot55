## The test songs were never in the training

Built with Camilla Sed in 2025. GTZAN has 1,000 songs of 30 seconds in ten genres. For the test, 200 of them were set aside before every song was cut into ten clips. The table above is from the best of the four networks below.

## The same songs in training and test give 90.4 percent

::figure split

If the clips are shuffled before the split, pieces of one song end up in both training and test, and the network can recognise the recording. The cross-validation of this project did that, with a U-Net a tenth of the size.

## Of three architectures, the U-Net does best

::figure networks

All read a Mel spectrogram, a picture of the sound. The best one is there twice, with and without augmentation (training on altered copies of the clips).

## The same method on other music

::figure datasets

Starting from what it learned on GTZAN, the network reaches 72.2 percent on Indian classical music and 96.5 on tabla rhythms (57 clips). A smaller one, trained from zero, reaches 41.1 on the eight genres of FMA Small.
