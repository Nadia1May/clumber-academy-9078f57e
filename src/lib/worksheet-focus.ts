import { isReadingBlock, type WorksheetBlock } from "./worksheet-types";

/** Reference material stays readable while students look back for a fact. */
export function keepReferenceVisible(blocks: WorksheetBlock[], index: number, selectedIndex: number): boolean {
  const block = blocks[index];
  if (!block) return false;
  return isReadingBlock(block) || (blocks[selectedIndex]?.kind === "scavenger" && index <= selectedIndex);
}