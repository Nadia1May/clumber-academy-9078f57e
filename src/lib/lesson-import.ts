import { worksheetBlockSchema, type WorksheetBlock } from "./worksheet-types";

export type ImportedCard = { front: string; back: string; hint: string };

export type ImportedLesson = {
  title: string;
  description: string;
  chapter_title: string;
  sub_topic: string;
  lesson_number: string;
  blocks: WorksheetBlock[];
  cards: ImportedCard[];
};

export type ImportResult = { ok: true; lesson: ImportedLesson } | { ok: false; error: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const newId = () => Math.random().toString(36).slice(2, 10);

/** Reads a whole lesson pasted as JSON (for example from Gemini) into editor-ready parts. */
export const parseLessonJson = (raw: string): ImportResult => {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) {
    return { ok: false, error: "That does not look like lesson code. Copy everything from the first { to the last }." };
  }
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return { ok: false, error: "The lesson code is incomplete or broken. Copy it again, from the first { to the last }." };
  }
  const rawBlocks = Array.isArray(data["blocks"]) ? (data["blocks"] as unknown[]) : [];
  if (!rawBlocks.length) return { ok: false, error: "No activities were found. The code needs a \"blocks\" list." };

  const cards: ImportedCard[] = (Array.isArray(data["cards"]) ? (data["cards"] as Record<string, unknown>[]) : [])
    .map((card) => ({
      front: text(card?.["term"]) || text(card?.["front"]),
      back: text(card?.["definition"]) || text(card?.["back"]),
      hint: text(card?.["hint"]),
    }))
    .filter((card) => card.front);

  const blocks: WorksheetBlock[] = [];
  for (const [index, item] of rawBlocks.entries()) {
    const kind = text((item as Record<string, unknown> | null)?.["kind"]) || "unknown";
    const parsed = worksheetBlockSchema.safeParse({ ...(item as object), id: newId() });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where = issue?.path.join(" > ") || "kind";
      return {
        ok: false,
        error: `Activity ${index + 1} (${kind}) could not be read. Check "${where}": ${issue?.message ?? "not recognised"}.`,
      };
    }
    // Cards in the paste are saved fresh, so a pasted card list block would point at nothing.
    if (parsed.data.kind === "linkedcards" && cards.length) continue;
    blocks.push(parsed.data);
  }

  return {
    ok: true,
    lesson: {
      title: text(data["title"]),
      description: text(data["description"]),
      chapter_title: text(data["chapter_title"]),
      sub_topic: text(data["sub_topic"]),
      lesson_number: text(data["lesson_number"]),
      blocks,
      cards,
    },
  };
};

/** Adds the lesson's revision cards just before the exam questions, or at the end when there are none. */
export const withLinkedCards = (blocks: WorksheetBlock[], cardIds: string[]): WorksheetBlock[] => {
  if (!cardIds.length) return blocks;
  const cardsBlock: WorksheetBlock = {
    kind: "linkedcards",
    id: newId(),
    title: "Revision cards",
    intro: "",
    minutes: 2,
    card_ids: cardIds,
  };
  const examIndex = blocks.findIndex((block) => block.kind === "exam");
  const at = examIndex < 0 ? blocks.length : examIndex;
  return [...blocks.slice(0, at), cardsBlock, ...blocks.slice(at)];
};
