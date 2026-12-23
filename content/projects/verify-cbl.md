## 63.12 x 0.22 is 13.89 rounded and 13.88 truncated

The product is 13.8864. COBOL's `ROUNDED` takes the nearest cent, 13.89, and a translation that truncates returns 13.88. On other amounts the two agree, so a test catches the bug only if it uses one where they do not.

## 42 of 42 cases classified, 19 by Z3 and 23 by sampling

::figure settled

The benchmark is 42 COBOL statements made for this purpose, with amounts from 0.01 to 100. Each is compared with a copy that truncates where COBOL rounds. Statements without `ROUNDED` are compared with themselves, as controls. Z3 looks for an input where the two differ, or proves there is none. When its time runs out, the tool tries random inputs.

## In 5 seconds Z3 alone settles 20 of the 42

::figure solver

For 14 it finds an input where the two differ, and for 6 it proves that they are always equal. On the other 22 it runs out of time, because rounding makes the equations hard. If random inputs find no difference, that is weaker than a proof, and the tool says which of the two you got.

## A language model writes the Java, and its success rate is unmeasured

In the full tool a language model translates the statement. If the check finds an input where the two differ, the model gets it back and tries again. The 42 cases test the checker only.
