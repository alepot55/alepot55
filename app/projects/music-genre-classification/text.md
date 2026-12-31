## The test songs were never in the training

Built with Camilla Sed in 2025. GTZAN has 1,000 songs of 30 seconds in ten genres. First 200 songs were set aside for the test, then every song was cut into ten clips. The table above is from the best of the four networks of 2025.

## With new artists it drops to 72.3 percent

::figure split

Songs of GTZAN often share an artist, so a network can score well by recognising who plays. Measured again in 2026, the same network is right on 88.5 percent of the clips when pieces of one song are on both sides. It is right on 80.9 with whole songs kept apart, and on 72.3 with whole artists.

## A model that knows more music reaches 92.1 percent

::figure pretrained

Six published audio models, used as they are, with a simple classifier trained on what they put out. The split keeps artists apart and is the one of other papers. The best published result found there is 91.4 percent: on 290 clips, that is level with the 92.1 of Audio Flamingo 3.

## Of three architectures, the U-Net does best

::figure networks

All read a Mel spectrogram, a picture of the sound. The best one is there twice, with and without augmentation (training on altered copies of the clips).

## The same method on other music

::figure datasets

Starting from what it learned on GTZAN, the network reaches 72.2 percent on Indian classical music and 96.5 on tabla rhythms (57 clips). A smaller one, trained from zero, reaches 41.1 on the eight genres of FMA Small.
