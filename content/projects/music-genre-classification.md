## 82.3 percent, on songs the network never heard

GTZAN has 1,000 songs of 30 seconds in ten genres. Each song is cut into ten clips, and 200 songs are held out before the cut. On those 2,000 clips the best network, a U-Net encoder, gets 82.3 percent right.

## Split after the cut and the same network reads 90.4

If the clips are shuffled first, pieces of one song end up in both training and test, and the network recognises the recording. Our own cross-validation did that, over clips and not over songs, and gave 90.4. It is the reason to trust 82.3.

## Three architectures, 7 points apart

| Network | Test accuracy |
| --- | --- |
| U-Net encoder, with augmentation | 82.3 |
| U-Net encoder | 81.8 |
| Residual blocks with attention | 79.8 |
| Small VGG | 75.2 |

All of them read a Mel spectrogram, a picture of the sound with 128 bands of pitch.

## Rock is the hard one: 114 of 200

It gets mistaken for country, disco and blues, among others. Classical gets all 200, jazz 193.

## Two more datasets, after retraining

Starting from these weights and training again, the network reaches 72.2 percent on Indian classical music and 96.5 on tabla rhythms, the second on only 57 clips. I built this with Camilla Sed in 2025.
