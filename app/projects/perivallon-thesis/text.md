## Coarse images make the waste hard to locate

::figure where

The labels only say whether a patch of 210 m contains waste. The position comes from the classifier's activation map, which shows how much each part of the image counted for the answer. At 120 cm per pixel one square of it is 38.4 m wide, and the median object is 7.5 m. An object is found when its centre falls in the tenth of the map with the highest values.

## The classifier learns from a model with finer images

::figure stages

The coarse model, the student, trains next to a second model, the teacher, that sees the same patch at 30 cm. Halfway through its network the student has the same grid as the teacher at the end. A small layer added there (577 parameters) learns to copy the teacher's map. After training the teacher is not needed.

## Objects found go from 28 to 66 percent

::figure recall

| Percent of objects found | 120 cm | 60 cm |
| --- | --- | --- |
| Plain classifier | 28 | 57 |
| Best published map method | 31 | 66 |
| Map copied at the end of the network | 39 | 68 |
| Map copied by the added layer | 66 | 79 |
| The teacher, on 30 cm images | 82 | 82 |

There are 351 objects on 50 test patches. Rows are means of six runs, the teacher is one model.

## The gain comes from the teacher's map

::figure alone

Without the teacher, the same layer finds 10 percent of the objects at 60 cm, as a random map does. At both resolutions it finds less than the plain classifier, in all six runs.

## The method also helps on aerial images

::figure aerial

Here the teacher sees images at 20 cm, and the test set has 4,032 objects. Moved to the satellite patches without retraining, the models with the added layer beat the plain ones in all six runs. At saying whether a patch has waste they do worse than calling every patch waste: 0.44 against 0.57 (F1, where 1 is perfect).

## Predictions written before the runs

::figure predictions

There were 124, and 87 came out as written. Each had a threshold, written before training, and a script checked it. Training again from the same seeds moved single runs by up to 3 points, so smaller gaps are noise.

## Defended at Politecnico di Milano in December 2026

The title is "Weakly supervised illegal landfill localization in remote sensing imagery with a finer-resolution teacher". The advisor was Piero Fraternali, and the co-advisors were Thomas Martinoli and Enrico Targhini.
