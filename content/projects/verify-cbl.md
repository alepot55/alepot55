## 63.12 x 0.22 is 13.89 in COBOL and 13.88 in Java

COBOL's `ROUNDED` rounds the half cent up. A translation that truncates gives a different cent on some inputs, and a test catches it only if it uses one of them.

## 42 of 42 cases classified, 19 by Z3 and 23 by sampling

::figure settled

The benchmark is 42 COBOL statements made for this purpose, with amounts from 0.01 to 100. Each is compared with a copy that truncates where COBOL rounds, the usual migration bug. Statements without `ROUNDED` are compared with themselves, as controls. Z3 looks for an input that separates the pair, or proves there is none. When its time runs out, the tool samples random inputs.

## 5 seconds are enough for about half

::figure solver

Decimal rounding makes hard equations. Run alone with a limit of 5 seconds, Z3 settles 20 of the 42, 14 with a counterexample and 6 with a proof of equality. Agreement found by sampling is evidence, weaker than a proof, and the tool reports which one you got.

## A language model writes the Java, and its success rate is unmeasured

The full pipeline has a model translate the statement, checks it, and sends the counterexample back for another try. The 42 cases test the checker only.
