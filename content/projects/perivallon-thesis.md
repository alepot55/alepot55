## At 120 cm the classifier points at squares of 38.4 m, and the median object is 7.5 m

::figure where

The labels only say whether a patch of 210 m contains waste. Where the waste is has to come from the classifier's activation map, which shows how much each part of the image counted for its answer. At 120 cm the classifier recognises 80 percent of the annotated patches, against 89 at 30 cm, but the objects in the tenth of the map with the highest values fall from 75 to 28 percent.

## An added layer of 577 parameters learns the map of a model that sees 30 cm

::figure stages

The coarse model, the student, trains next to a teacher that sees the same patch at 30 cm and finds 82 percent of the objects, against the plain classifier's 75. Halfway through its network the 120 cm student has the teacher's last grid, 22 squares by 22, so a small layer added there, the head, learns to copy the teacher's map. Only training uses the teacher, so an agency would buy 30 cm images once, for the training area.

## Objects found go from 28 to 66 percent at 120 cm, and from 57 to 79 at 60 cm

::figure recall

| Percent of objects found | 60 cm | 120 cm |
| --- | --- | --- |
| Baseline classifier | 57 | 28 |
| Best published map method | 66 | 31 |
| Student, map copied at the end | 68 | 39 |
| Student, where the grids match | 79 | 66 |
| Teacher, 30 cm image | 82 | 82 |

An object is found when its centre falls in the tenth of the map with the highest values. There are 351 on 50 test patches. Rows are means of six runs, the teacher is one model.

## Without the teacher the same head finds 10 percent at 60 cm, as a random map does

::figure alone

At 120 cm it finds 23 percent, and at both resolutions less than the baseline in all six runs, so the gain comes from the teacher's map.

## On aerial images a 20 cm teacher takes the objects found from 36 to 53 percent at 120 cm

::figure aerial

That test set has 370 annotated images and 4,032 objects. Moved to the satellite patches with no retraining, the aerial students beat their baselines in all six runs, 46 percent against 24 at 120 cm. They are worse at saying whether a patch has waste: with the threshold set on aerial images they score 0.44 (F1, where 1 is perfect), and calling every patch waste would score 0.57.

## Of 124 predictions written before the runs, 37 were wrong

::figure predictions

I wrote each expected result with a threshold before training, and a script checked it. Training again from the same seeds moved single runs by up to 3 points, so smaller gaps are noise.

## Defended at Politecnico di Milano in December 2026

The title is "Weakly supervised illegal landfill localization in remote sensing imagery with a finer-resolution teacher". Piero Fraternali was my advisor, Thomas Martinoli and Enrico Targhini my co-advisors.
