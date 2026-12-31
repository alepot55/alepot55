## A test can miss the lost cent

COBOL's `ROUNDED` takes the nearest cent. A translation that truncates drops what is left over, and as long as that is less than half a cent the two agree. A test catches the bug only if it uses an amount where they differ.

## Random tests miss 125 of 465 wrong lines

::figure faults

A script changed one thing in 821 right lines of Java: another rounding, a `double`, fewer digits in a division. verify-cbl then said which ones are wrong.

| Of the 821 changed lines | Lines |
| --- | --- |
| Wrong for some input, each confirmed by running both programs | 481 |
| Still right on every input, proved | 302 |
| Not decided | 38 |

The figure leaves out 16 wrong lines with a power, where random tests were not tried.

## It follows the arithmetic of both languages

5.75 times 0.22 is 1.265, which rounds up to 1.27. A Java `double` holds a number a little below that, and gives 1.26. verify-cbl reads both sides with the digits they really keep, tries about 10,000 inputs, then looks for a proof by algebra and with Z3, a solver. It calls two lines the same only after a proof. Its reading was compared with GnuCOBOL and Java; the rules for IBM's compiler come from the manual.

## A language model can write the translation

The model writes one line of Java for each calculation. If the check fails, it is told what went wrong and tries again, three times in all. A line that still fails is marked in the Java. How often a model gets it right was not measured.
