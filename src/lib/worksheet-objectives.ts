/**
 * A worksheet's saved description doubles as its learning objectives.
 * Teachers write one objective per line; older single-paragraph descriptions
 * simply read as one objective, so nothing needs rewriting.
 */
export const learningObjectives = (value: string): string[] =>
  value
    .split(/\r?\n+/)
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);

/** Objectives flattened into one calm sentence, for page descriptions. */
export const objectivesSummary = (value: string): string => learningObjectives(value).join("; ");
