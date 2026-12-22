## At 120 cm one cell of the map is 38.4 m wide, and the median object is 7.5 m

Labels say only whether a 210 m patch contains waste, so the position comes from the classifier's activation map. At 120 cm the classifier still recognises 80 percent of annotated patches, against 89 at 30 cm. The objects inside the hottest 10 percent of the map fall from 75 to 28 percent.

## A head of 577 parameters copies the teacher's map on a shared 22 by 22 grid

Grid-matched distillation trains the coarse model next to a frozen teacher that sees the same patch at 30 cm. At 120 cm the student's second stage shares the grid of the teacher's last, so a small head there learns the map cell by cell, with no upsampling. At inference the teacher is gone: an agency would buy 30 cm imagery once, for the training area.

## Recall goes from 0.28 to 0.66 at 120 cm and from 0.57 to 0.79 at 60 cm

Recall is the share of 351 objects, on 50 satellite test patches, whose centre falls in the hottest 10 percent of the map. Rows are means of six runs; the teacher is one model. The grid-matched head beats the three rows above it in all six, with no detectable loss in classification.

| Model | 60 cm | 120 cm |
| --- | --- | --- |
| Baseline classifier | 0.57 | 0.28 |
| Best published map method | 0.66 | 0.31 |
| Student, last stage | 0.68 | 0.39 |
| Student, grid-matched head | 0.79 | 0.66 |
| Teacher, 30 cm image | 0.82 | 0.82 |

## Without the teacher the same head scores 0.10 at 60 cm, as a random map does

At 120 cm it reaches 0.23, and at both resolutions it is below the baseline in all six runs. The gain therefore comes from the teacher's map. A small F1 gain at 60 cm comes from the training schedule: a baseline on that schedule shows the same one.

## On aerial images a 20 cm teacher takes recall from 0.36 to 0.53 at 120 cm

That test set has 370 annotated images and 4,032 objects. On the satellite patches, with no retraining, the aerial students beat the aerial baselines in all six runs, 0.46 against 0.24 at 120 cm. Their decision threshold does not transfer: F1 at 120 cm drops to 0.44, below the 0.57 of calling every patch waste.

## Of 124 predictions written before the runs, 37 were wrong

I wrote each expected result with a numeric threshold before training, and a script checked it. The teacher, fixed by convention, turned out to be the best of six; when each student learns from the 30 cm model of its own seed, recall at 120 cm is 0.64. Retraining with the same seeds moved single runs by up to 0.03, so smaller gaps are noise.
