## Coarse images make the waste hard to locate

::figure where

The labels only say whether a patch of 210 m contains waste. The position has to come from the classifier's activation map, which shows how much each part of the image counted for the answer. At 120 cm per pixel one square of that map is 38.4 m wide, and the median object is 7.5 m. The classifier still recognises most annotated patches, but finds far fewer objects than at 30 cm. An object is found when its centre falls in the tenth of the map with the highest values.

## The classifier learns from a model with finer images

::figure stages

The coarse model, the student, trains next to a second model, the teacher, that sees the same patch at 30 cm. Halfway through its network the 120 cm student has the same grid as the teacher at the end. A small layer added there, the head (577 parameters), learns to copy the teacher's map. Only training uses the teacher, so an agency would buy 30 cm images once, for the training area.

## Objects found go from 28 to 66 percent

::figure recall

| Percent of objects found | 60 cm | 120 cm |
| --- | --- | --- |
| Baseline classifier | 57 | 28 |
| Best published map method | 66 | 31 |
| Student, map copied at the end | 68 | 39 |
| Student, where the grids match | 79 | 66 |
| Teacher, 30 cm image | 82 | 82 |

There are 351 objects on 50 test patches. Rows are means of six runs, the teacher is one model.

## The gain comes from the teacher's map

::figure alone

Without the teacher, the same head finds 10 percent of the objects at 60 cm, as a random map does. At both resolutions it finds less than the baseline classifier, in all six runs.

## The method also helps on aerial images

::figure aerial

Here the teacher sees images at 20 cm, and the test set has 370 annotated images with 4,032 objects. Moved to the satellite patches without retraining, the aerial students beat their baselines in all six runs. They are worse at saying whether a patch has waste: with the threshold set on aerial images they score 0.44 (F1, where 1 is perfect). Calling every patch waste would score 0.57.

## I wrote the predictions before the runs

::figure predictions

There were 124, and 87 came out as written. Each had a threshold, written before training, and a script checked it. Training again from the same seeds moved single runs by up to 3 points, so smaller gaps are noise.

## Defended at Politecnico di Milano in December 2026

The title is "Weakly supervised illegal landfill localization in remote sensing imagery with a finer-resolution teacher". Piero Fraternali was my advisor, Thomas Martinoli and Enrico Targhini my co-advisors.
