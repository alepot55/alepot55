## 63.12 x 0.22 is 13.89 in COBOL and 13.88 in Java

COBOL's `ROUNDED` rounds the half cent up. A translation that truncates gives a different cent on some inputs and the same one on all the others. A test passes unless someone picked the right numbers.

## 42 of 42 cases classified, 19 by proof and 23 by sampling

The benchmark is 42 pairs of COBOL and Java statements that I wrote, equal or different in how they round, with amounts from 0.01 to 100. Z3 looks for an input that separates the pair, or proves there is none. When its time runs out, the tool samples random inputs.

| Settled by | Cases |
| --- | --- |
| Z3, with a counterexample or a proof | 19 |
| Random sampling | 23 |

## 5 seconds are enough for about half

Decimal rounding makes hard equations. Run alone with a limit of 5 seconds, Z3 settles 20 of the 42, 14 with a counterexample and 6 with a proof of equality. Agreement found by sampling is evidence and not a proof, and the tool reports which one you got.

## A language model writes the Java, and its success rate is unmeasured

The full pipeline has a model translate the statement, checks it, and sends the counterexample back for another try. The 42 cases test the checker. I have not measured how often the model is right.
