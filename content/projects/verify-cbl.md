## A test can miss the lost cent

63.12 x 0.22 is 13.8864. COBOL's `ROUNDED` takes the nearest cent, 13.89. A translation that truncates returns 13.88. On other amounts the two agree, so a test catches the bug only if it uses an amount where they differ.

## Right on all 42 made-up cases

::figure settled

The benchmark is 42 COBOL statements made for this purpose, with amounts from 0.01 to 100. Each is compared with a copy that truncates where COBOL rounds. Statements without `ROUNDED` are compared with themselves, as controls. The solver Z3 looks for an input where the two differ, or proves there is none. When its time runs out, the tool tries random inputs.

## Z3 alone settles 20 of the 42

::figure solver

For these, 5 seconds are enough to find a counterexample (an input where the two differ) or to prove that the two are always equal. On the other 22 it runs out of time, because rounding makes the equations hard. If random inputs then find no difference, that is weaker than a proof.

## The language model's success rate is not measured

In the full tool a language model translates the statement to Java. If the check finds an input where the two differ, the model gets it back and tries again. The 42 cases test the checker only.
