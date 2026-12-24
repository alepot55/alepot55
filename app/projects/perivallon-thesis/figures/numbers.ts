/**
 * Percent of the waste objects found in the tenth of the image that a model marks most, on the satellite test set: by the plain
 * classifier, and with the layer trained next to the teacher. The table of the write-up has them too, and tests/numbers.test.ts
 * compares them.
 */
export const FOUND = {
  coarse: { before: 28, after: 66 },
  fine: { before: 57, after: 79 },
  teacher: 82,
}
