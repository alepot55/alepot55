## 82.3 percent on 200 held-out songs

GTZAN has 1,000 songs of 30 seconds in ten genres. Each song is cut into ten clips, and 200 songs are held out before the cut. On those 2,000 clips the best network, a U-Net encoder, gets 82.3 percent right.

## Split by clip, a network a tenth of the size reads 90.4

::figure split

If the clips are shuffled first, pieces of one song end up in both training and test, and the network recognises the recording. Our own cross-validation did that, with a smaller U-Net, and gave 90.4.

## Three architectures, 7 points apart

| Network | Test accuracy |
| --- | --- |
| U-Net encoder, with augmentation | 82.3 |
| U-Net encoder | 81.8 |
| Residual blocks with attention | 79.8 |
| Small VGG | 75.2 |

All of them read a Mel spectrogram, a picture of the sound with 128 bands of pitch.

## Rock has the lowest score, 114 of 200

::figure heard

The network takes it most often for country (30 clips) and disco (17). Classical gets all 200, jazz 193.

## Three more datasets, after retraining

Starting from these weights and training again, the network reaches 72.2 percent on Indian classical music, 96.5 on tabla rhythms (57 clips) and 41.1 on the eight genres of FMA Small. I built this with Camilla Sed in 2025.
