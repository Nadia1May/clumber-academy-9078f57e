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

export const worksheetBlockSchema = z.discriminatedUnion("kind", [
  conceptBlock,
  revealBlock,
  selfCheckBlock,
  flashcardBlock,
  downloadBlock,
]);

export type WorksheetBlock = z.infer<typeof worksheetBlockSchema>;
export type BlockKind = WorksheetBlock["kind"];

export const worksheetSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(160),
  subject: z.string().trim().min(1).max(80),
  description: z.string().trim().max(1000).default(""),
  published: z.boolean().default(false),
  blocks: z.array(worksheetBlockSchema).default([]),
});

export type WorksheetInput = z.infer<typeof worksheetSchema>;

export type Worksheet = {
  id: string;
  title: string;
  subject: string;
  description: string;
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
  }
};

export const parseBlocks = (value: unknown): WorksheetBlock[] => {
  const parsed = z.array(worksheetBlockSchema).safeParse(value);
  return parsed.success ? parsed.data : [];
};
