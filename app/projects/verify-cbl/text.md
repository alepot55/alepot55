## A test can miss the lost cent

COBOL's `ROUNDED` takes the nearest cent. A translation that truncates drops what is left over, and as long as that is less than half a cent the two agree. A test catches the bug only if it uses an amount where they differ.

## Right on all 42 made-up cases

::figure cases

The benchmark is 42 COBOL statements made for this purpose, with amounts from 0.01 to 100. Each is compared with a copy that truncates where COBOL rounds. Statements without `ROUNDED` are compared with themselves, as controls.

The solver Z3 looks for an input where the two differ, or proves there is none. Rounding makes the equations hard: in the recorded run Z3 alone runs out of time on 22 cases. So the tool stops it after 2 seconds and tries random inputs. If they find no difference, that is weaker than a proof.

## The language model's success rate is not measured

In the full tool a language model translates the statement to Java. If the check finds an input where the two differ, the model is told what went wrong and tries again, three times in all. The 42 cases test the checker only.
