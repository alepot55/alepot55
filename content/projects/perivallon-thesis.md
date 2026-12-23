## At 120 cm one cell of the map is 38.4 m wide, and the median object is 7.5 m

The labels only say whether a patch of 210 m contains waste, so its position has to come from the classifier's own activation map. At 120 cm the classifier still recognises 80 percent of the annotated patches, against 89 at 30 cm. The objects inside the hottest 10 percent of the map fall from 75 to 28 percent.

## A head of 577 parameters copies the teacher's map on a shared grid of 22 by 22

The coarse model trains next to a frozen teacher that sees the same patch at 30 cm. At 120 cm the second stage of the student has the same grid as the last stage of the teacher, so a small head there learns the map cell by cell, with no upsampling. Only training uses the teacher, so an agency would buy 30 cm images once, for the training area.

## Recall goes from 0.28 to 0.66 at 120 cm and from 0.57 to 0.79 at 60 cm

::figure recall

| Model | 60 cm | 120 cm |
| --- | --- | --- |
| Baseline classifier | 0.57 | 0.28 |
| Best published map method | 0.66 | 0.31 |
| Student, last stage | 0.68 | 0.39 |
| Student, shared grid | 0.79 | 0.66 |
| Teacher, 30 cm image | 0.82 | 0.82 |

Recall is the share of 351 objects, on 50 test patches, whose centre falls in the hottest 10 percent of the map. Rows are means of six runs; the teacher is one model.

## Without the teacher the same head scores 0.10 at 60 cm, as a random map does

::figure alone

At 120 cm it reaches 0.23. At both resolutions it is below the baseline in all six runs, so the gain comes from the teacher's map.

## On aerial images a 20 cm teacher takes recall from 0.36 to 0.53 at 120 cm

::figure aerial

That test set has 370 annotated images and 4,032 objects. Moved to the satellite patches with no retraining, the aerial students beat the aerial baselines in all six runs, 0.46 against 0.24 at 120 cm. With their aerial decision threshold, F1 drops to 0.44, below the 0.57 of calling every patch waste.

## Of 124 predictions written before the runs, 37 were wrong

::figure predictions

I wrote each expected result with a threshold before training, and a script checked it. Retraining with the same seeds moved single runs by up to 0.03, so smaller gaps are noise.

## Defended at Politecnico di Milano in December 2026

The title is "Weakly supervised illegal landfill localization in remote sensing imagery with a finer-resolution teacher". Piero Fraternali was my advisor, Thomas Martinoli and Enrico Targhini my co-advisors.
