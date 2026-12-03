// Rules for the "students label it" mode of the diagram labeller.
// Pure helpers so the marking can be tested without the page.

export type LabelPin = { label: string };

const tidy = (text: string) => text.trim().replace(/\s+/g, " ").toLowerCase();

/** Pins students are asked to label: only those the teacher has named. */
export const labelledPinIndices = (pins: LabelPin[]) =>
  pins.map((pin, index) => (pin.label.trim() ? index : -1)).filter((index) => index >= 0);

/** A word-bank label fits a pin when the wording matches, so two pins sharing a label are interchangeable. */
export const labelFitsPin = (pins: LabelPin[], pinIndex: number, labelIndex: number) => {
  const pin = pins[pinIndex];
  const label = pins[labelIndex];
  if (!pin || !label) return false;
  return tidy(pin.label) !== "" && tidy(pin.label) === tidy(label.label);
};

/** Marks the student's choices (pin index to word-bank index) into right and still-to-try pins. */
export const markLabels = (pins: LabelPin[], placed: Record<number, number>) => {
  const correct: number[] = [];
  const retry: number[] = [];
  for (const pinIndex of labelledPinIndices(pins)) {
    const labelIndex = placed[pinIndex];
    if (labelIndex === undefined) continue;
    (labelFitsPin(pins, pinIndex, labelIndex) ? correct : retry).push(pinIndex);
  }
  return { correct, retry };
};
