import { z } from "zod";

export const conceptBlock = z.object({
  kind: z.literal("concept"),
  id: z.string(),
  title: z.string().default(""),
  text: z.string().default(""),
  callout: z.string().default(""),
});

export const revealBlock = z.object({
  kind: z.literal("reveal"),
  id: z.string(),
  title: z.string().default(""),
  steps: z.array(z.object({ label: z.string().default(""), text: z.string().default("") })).default([]),
});

export const selfCheckBlock = z.object({
  kind: z.literal("selfcheck"),
  id: z.string(),
  question: z.string().default(""),
  options: z
    .array(z.object({ text: z.string().default(""), correct: z.boolean().default(false), feedback: z.string().default("") }))
    .default([]),
  support: z.string().default(""),
});

export const flashcardBlock = z.object({
  kind: z.literal("flashcards"),
  id: z.string(),
  title: z.string().default(""),
  cards: z.array(z.object({ term: z.string().default(""), definition: z.string().default("") })).default([]),
});

export const downloadBlock = z.object({
  kind: z.literal("download"),
  id: z.string(),
  title: z.string().default(""),
  description: z.string().default(""),
  url: z.string().default(""),
  label: z.string().default("Download the PDF"),
});

export const embedBlock = z.object({
  kind: z.literal("embed"),
  id: z.string(),
  title: z.string().default(""),
  description: z.string().default(""),
  code: z.string().default(""),
  height: z.enum(["auto", "300", "500", "700"]).default("auto"),
});

export const ragBlock = z.object({
  kind: z.literal("rag"),
  id: z.string(),
  title: z.string().default(""),
  intro: z.string().default(""),
  statements: z.array(z.object({ text: z.string().default("") })).default([]),
});

export const worksheetBlockSchema = z.discriminatedUnion("kind", [
  conceptBlock,
  revealBlock,
  selfCheckBlock,
  flashcardBlock,
  downloadBlock,
  embedBlock,
  ragBlock,
]);

export type WorksheetBlock = z.infer<typeof worksheetBlockSchema>;
export type BlockKind = WorksheetBlock["kind"];

export const worksheetSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(120).default(""),
  subject: z.string().trim().min(1).max(80).default("GCSE Biology"),
  subjects: z.array(z.string()).default([]),
  exam_boards: z.array(z.string()).default([]),
  science_types: z.array(z.string()).default([]),
  tiers: z.array(z.string()).default([]),
  description: z.string().trim().max(1000).default(""),
  chapter_title: z.string().trim().max(120).default("General"),
  lesson_number: z.string().trim().max(20).default(""),
  lesson_order: z.number().int().min(0).max(10000).default(0),
  estimated_minutes: z.number().int().min(1).max(240).default(5),
  published: z.boolean().default(false),
  blocks: z.array(worksheetBlockSchema).default([]),
});

export type WorksheetInput = z.infer<typeof worksheetSchema>;

export type Worksheet = {
  id: string;
  title: string;
  slug: string;
  subject: string;
  subjects: string[];
  exam_boards: string[];
  science_types: string[];
  tiers: string[];
  description: string;
  chapter_title: string;
  lesson_number: string;
  lesson_order: number;
  estimated_minutes: number;
  published: boolean;
  blocks: WorksheetBlock[];
  updated_at?: string;
};

export const blockLabels: Record<BlockKind, string> = {
  concept: "Concept chunk",
  reveal: "Step by step reveal",
  selfcheck: "Gentle self check",
  flashcards: "Key term flash cards",
  download: "Printable resource",
  embed: "Custom interactive or embed",
  rag: "Red, amber, green confidence checklist",
};

export const newBlock = (kind: BlockKind): WorksheetBlock => {
  const id = Math.random().toString(36).slice(2, 10);
  switch (kind) {
    case "concept":
      return { kind, id, title: "", text: "", callout: "" };
    case "reveal":
      return { kind, id, title: "", steps: [{ label: "Step 1", text: "" }] };
    case "selfcheck":
      return {
        kind,
        id,
        question: "",
        options: [
          { text: "", correct: true, feedback: "" },
          { text: "", correct: false, feedback: "" },
        ],
        support: "",
      };
    case "flashcards":
      return { kind, id, title: "", cards: [{ term: "", definition: "" }] };
    case "download":
      return { kind, id, title: "", description: "", url: "", label: "Download the PDF" };
    case "embed":
      return { kind, id, title: "", description: "", code: "", height: "auto" };
    case "rag":
      return { kind, id, title: "How confident do you feel?", intro: "", statements: [{ text: "" }] };
  }
};

export const parseBlocks = (value: unknown): WorksheetBlock[] => {
  const parsed = z.array(worksheetBlockSchema).safeParse(value);
  return parsed.success ? parsed.data : [];
};

export const cloneBlock = (block: WorksheetBlock): WorksheetBlock => ({
  ...structuredClone(block),
  id: Math.random().toString(36).slice(2, 10),
});
