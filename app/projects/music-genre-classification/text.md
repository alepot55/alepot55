## 82.3 percent on songs the network never heard

I built this with Camilla Sed in 2025. GTZAN has 1,000 songs of 30 seconds in ten genres. We set 200 aside for the test, then cut every song into ten clips. On the 2,000 test clips the best network, a U-Net encoder, gets 82.3 percent right.

## The same songs in training and test give 90.4 percent

::figure split

If the clips are shuffled before the split, pieces of one song end up in both training and test, and the network can recognise the recording. Our cross-validation did that, with a U-Net a tenth of the size.

## Of three architectures, the U-Net does best

::figure networks

All read a Mel spectrogram, a picture of the sound. The U-Net is there twice, with and without augmentation (training on altered copies of the clips).

## Rock has the lowest score

The network gets 114 of the 200 rock clips right. It takes the others most often for country (30 clips) and disco (17). On classical it gets all 200, on jazz 193.

## Other music, after retraining

::figure datasets

Starting from what it learned on GTZAN, the network reaches 72.2 percent on Indian classical music and 96.5 on tabla rhythms (57 clips). A smaller one, trained from zero, reaches 41.1 on the eight genres of FMA Small.
