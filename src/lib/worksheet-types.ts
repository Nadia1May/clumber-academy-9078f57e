import { z } from "zod";
import { pictureAligns, pictureSizes } from "@/lib/picture-layout";

const audioUrlField = z.string().refine((value) => {
  if (!value) return true;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}, "Use a secure HTTPS recording link.").optional();

const minutesField = z.number().min(0).max(120).default(0);

// Reading blocks are timed too, so existing lessons pick up a sensible reading time.
export const conceptBlock = z.object({
  kind: z.literal("concept"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  minutes: z.number().min(0).max(120).default(3),
  text: z.string().default(""),
  callout: z.string().default(""),
  image: z.string().default(""),
  image_alt: z.string().default(""),
  // Pictures placed inside the reading with a "[picture 1]" line; an empty src means removed, so numbers stay stable.
  images: z.array(z.object({ src: z.string().default(""), alt: z.string().default(""), size: z.enum(pictureSizes).default("full"), align: z.enum(pictureAligns).default("left") })).default([]),
});

export const revealBlock = z.object({
  kind: z.literal("reveal"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  minutes: z.number().min(0).max(120).default(4),
  steps: z.array(z.object({ label: z.string().default(""), text: z.string().default("") })).default([]),
});

export const selfCheckBlock = z.object({
  kind: z.literal("selfcheck"),
  id: z.string(),
  audio_url: audioUrlField,
  question: z.string().default(""),
  options: z
    .array(z.object({ text: z.string().default(""), correct: z.boolean().default(false), feedback: z.string().default("") }))
    .default([]),
  support: z.string().default(""),
});

export const flashcardBlock = z.object({
  kind: z.literal("flashcards"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  minutes: minutesField,
  cards: z
    .array(z.object({ term: z.string().default(""), image: z.string().default(""), definition: z.string().default("") }))
    .default([]),
});

export const downloadBlock = z.object({
  kind: z.literal("download"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  description: z.string().default(""),
  url: z.string().default(""),
  label: z.string().default("Download the PDF"),
});

export const embedBlock = z.object({
  kind: z.literal("embed"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  description: z.string().default(""),
  code: z.string().default(""),
  height: z.enum(["auto", "300", "500", "700"]).default("auto"),
});

export const ragBlock = z.object({
  kind: z.literal("rag"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  statements: z.array(z.object({ text: z.string().default("") })).default([]),
});

export const scavengerBlock = z.object({
  kind: z.literal("scavenger"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  minutes: z.number().min(0).max(120).default(8),
  sources: z.array(z.object({ label: z.string().default(""), detail: z.string().default("") })).default([]),
  items: z.array(z.object({ text: z.string().default(""), hint: z.string().default(""), answer: z.string().optional() })).default([]),
});

export const breatherBlock = z.object({
  kind: z.literal("breather"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default("A short breather"),
  minutes: z.number().min(0).max(120).default(0.5),
  text: z.string().default(""),
});

export const oddOneOutBlock = z.object({
  kind: z.literal("oddoneout"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  question: z.string().default(""),
  minutes: minutesField,
  items: z
    .array(z.object({ text: z.string().default(""), image: z.string().default(""), odd: z.boolean().default(false) }))
    .default([]),
  note: z.string().default(""),
});

export const trueFalseBlock = z.object({
  kind: z.literal("truefalse"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  minutes: minutesField,
  statements: z
    .array(z.object({ text: z.string().default(""), answer: z.boolean().default(true), note: z.string().default("") }))
    .default([]),
});

export const mcqBlock = z.object({
  kind: z.literal("mcq"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  question: z.string().default(""),
  image: z.string().default(""),
  minutes: minutesField,
  options: z
    .array(z.object({ text: z.string().default(""), correct: z.boolean().default(false), feedback: z.string().default("") }))
    .default([]),
  support: z.string().default(""),
});

export const matchingBlock = z.object({
  kind: z.literal("matching"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  minutes: minutesField,
  pairs: z
    .array(z.object({ left: z.string().default(""), leftImage: z.string().default(""), right: z.string().default("") }))
    .default([]),
});

export const errorReasoningBlock = z.object({
  kind: z.literal("errormath"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  minutes: minutesField,
  scenario: z.string().default(""),
  questions: z
    .array(z.object({ text: z.string().default(""), hint: z.string().default(""), answer: z.string().default("") }))
    .default([]),
});

export const solutionsBlock = z.object({
  kind: z.literal("solutions"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  items: z.array(z.object({ label: z.string().default(""), text: z.string().default("") })).default([]),
});

export const annotatorBlock = z.object({
  kind: z.literal("annotator"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  minutes: minutesField,
  image: z.string().default(""),
  // explore: tap pins to reveal labels. label: students match names from a word bank. both: a switch between the two.
  mode: z.enum(["explore", "label", "both"]).default("explore"),
  pins: z
    .array(
      z.object({
        x: z.number().min(0).max(100),
        y: z.number().min(0).max(100),
        label: z.string().default(""),
        note: z.string().default(""),
      }),
    )
    .default([]),
});

export const categorySortBlock = z.object({
  kind: z.literal("categorysort"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  minutes: minutesField,
  bins: z.array(z.object({ name: z.string().default("") })).default([]),
  items: z
    .array(z.object({ text: z.string().default(""), image: z.string().default(""), bin: z.number().int().min(0).default(0) }))
    .default([]),
});

export const sequenceBlock = z.object({
  kind: z.literal("sequence"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  minutes: minutesField,
  items: z.array(z.object({ text: z.string().default("") })).default([]),
});

export const wordTapBlock = z.object({
  kind: z.literal("wordtap"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  intro: z.string().default(""),
  minutes: minutesField,
  mode: z.enum(["tap", "gap"]).default("tap"),
  sentences: z
    .array(z.object({ text: z.string().default(""), targets: z.array(z.string()).default([]) }))
    .default([]),
  bank: z.array(z.string()).default([]),
});

export const examBlock = z.object({
  kind: z.literal("exam"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default("Exam questions"),
  minutes: minutesField,
  questions: z
    .array(
      z.object({
        text: z.string().default(""),
        image: z.string().default(""),
        marks: z.number().int().min(0).max(50).default(1),
        hint: z.string().default(""),
        markscheme: z.string().default(""),
      }),
    )
    .default([]),
});

export const linkedCardsBlock = z.object({
  kind: z.literal("linkedcards"),
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default("Revision cards"),
  intro: z.string().default(""),
  minutes: minutesField,
  card_ids: z.array(z.string()).default([]),
});

const reasoningFields = {
  id: z.string(),
  audio_url: audioUrlField,
  title: z.string().default(""),
  minutes: minutesField,
  scenario: z.string().default(""),
  image: z.string().default(""),
  image_alt: z.string().default(""),
};

export const rippleBlock = z.object({
  ...reasoningFields,
  kind: z.literal("ripple"),
  questions: z.array(z.object({ text: z.string().default(""), hint: z.string().default(""), answer: z.string().default("") })).default([]),
});

export const mysteryBlock = z.object({
  ...reasoningFields,
  kind: z.literal("mystery"),
  clues: z.array(z.object({ text: z.string().default("") })).default([]),
  question: z.string().default(""),
  options: z.array(z.object({ text: z.string().default(""), feedback: z.string().default("") })).default([]),
  hint: z.string().default(""),
  solution: z.string().default(""),
});

export const evaluateRankBlock = z.object({
  ...reasoningFields,
  kind: z.literal("evaluaterank"),
  criterion: z.string().default(""),
  options: z.array(z.object({ text: z.string().default("") })).default([]),
  hint: z.string().default(""),
  answer: z.string().default(""),
});

export const examinerBlock = z.object({
  ...reasoningFields,
  kind: z.literal("examiner"),
  student_answer: z.string().default(""),
  criteria: z.array(z.object({ text: z.string().default(""), achieved: z.boolean().default(false), explanation: z.string().default("") })).default([]),
  hint: z.string().default(""),
  improved_answer: z.string().default(""),
});

export const worksheetBlockSchema = z.discriminatedUnion("kind", [
  conceptBlock,
  revealBlock,
  selfCheckBlock,
  flashcardBlock,
  downloadBlock,
  embedBlock,
  ragBlock,
  scavengerBlock,
  breatherBlock,
  oddOneOutBlock,
  trueFalseBlock,
  mcqBlock,
  matchingBlock,
  errorReasoningBlock,
  solutionsBlock,
  annotatorBlock,
  categorySortBlock,
  sequenceBlock,
  wordTapBlock,
  examBlock,
  linkedCardsBlock,
  rippleBlock,
  mysteryBlock,
  evaluateRankBlock,
  examinerBlock,
]);

export type WorksheetBlock = z.infer<typeof worksheetBlockSchema>;
export type BlockKind = WorksheetBlock["kind"];

export const worksheetSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().max(120).default(""),
  subject: z.string().trim().min(1).max(80).default("GCSE Biology"),
  subjects: z.array(z.string()).default([]),
  year_group: z.string().trim().max(20).default(""),
  exam_boards: z.array(z.string()).default([]),
  science_types: z.array(z.string()).default([]),
  tiers: z.array(z.string()).default([]),
  description: z.string().trim().max(1000).default(""),
  chapter_title: z.string().trim().max(120).default("General"),
  sub_topic: z.string().trim().max(120).default(""),
  lesson_number: z.string().trim().max(20).default(""),
  lesson_order: z.number().int().min(0).max(10000).default(0),
  estimated_minutes: z.number().int().min(0).max(1000).default(0),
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
  year_group: string;
  exam_boards: string[];
  science_types: string[];
  tiers: string[];
  description: string;
  chapter_title: string;
  sub_topic: string;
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
  flashcards: "Flip cards",
  download: "Printable resource",
  embed: "Custom interactive or embed",
  rag: "Red, amber, green confidence checklist",
  scavenger: "Scavenger hunt",
  breather: "Mindful breather",
  oddoneout: "Odd one out",
  truefalse: "True or false",
  mcq: "Gentle multiple choice",
  matching: "Matching matrix",
  errormath: "Spot the mistake",
  solutions: "Solutions vault",
  annotator: "Diagram labeller",
  categorysort: "Category sort",
  sequence: "Sequence ordering",
  wordtap: "Keyword tap or gap fill",
  exam: "Exam questions",
  linkedcards: "Linked revision cards",
  ripple: "Predict the Ripple Effect",
  mystery: "Diagnostic Mystery",
  evaluaterank: "Evaluate & Rank",
  examiner: "Examiner's Hat",
};

/** Teacher-facing drawer groups. Students never see these level names, only the task titles. */
export const blockCategories: { label: string; hint: string; kinds: BlockKind[] }[] = [
  {
    label: "Flipped lesson flow",
    hint: "The calm structure tasks that open every flipped lesson.",
    kinds: ["scavenger", "breather"],
  },
  {
    label: "Core anchors",
    hint: "Explanations, step by step reveals, downloads, confidence checklists, and your own interactives.",
    kinds: ["concept", "reveal", "download", "rag", "embed", "selfcheck"],
  },
  {
    label: "Level 1, pure recognition",
    hint: "Gentle first contact with the key ideas, no pressure.",
    kinds: ["oddoneout", "flashcards", "truefalse", "mcq", "wordtap"],
  },
  {
    label: "Level 2, structure and matching",
    hint: "Linking symbols, terms, diagrams and sequences.",
    kinds: ["matching", "annotator", "categorysort", "sequence"],
  },
  {
    label: "Level 3, context and error reasoning",
    hint: "Applying ideas and fixing mistakes, with answers kept in the vault.",
    kinds: ["ripple", "mystery", "evaluaterank", "examiner", "errormath", "solutions"],
  },
  {
    label: "Lesson pack finish",
    hint: "Close the lesson with its revision cards and real exam style questions.",
    kinds: ["linkedcards", "exam"],
  },
];

export const newBlock = (kind: BlockKind): WorksheetBlock => {
  const id = Math.random().toString(36).slice(2, 10);
  switch (kind) {
    case "concept":
      return { kind, id, title: "", minutes: 3, text: "", callout: "", image: "", image_alt: "", images: [] };
    case "reveal":
      return { kind, id, title: "", minutes: 4, steps: [{ label: "Step 1", text: "" }] };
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
      return { kind, id, title: "", minutes: 0, cards: [{ term: "", image: "", definition: "" }] };
    case "download":
      return { kind, id, title: "", description: "", url: "", label: "Download the PDF" };
    case "embed":
      return { kind, id, title: "", description: "", code: "", height: "auto" };
    case "rag":
      return { kind, id, title: "How confident do you feel?", intro: "", statements: [{ text: "" }] };
    case "scavenger":
      return {
        kind,
        id,
        title: "Scavenger hunt",
        intro: "",
        minutes: 8,
        sources: [{ label: "", detail: "" }],
        items: [{ text: "", hint: "" }],
      };
    case "breather":
      return { kind, id, title: "A short breather", minutes: 0.5, text: "" };
    case "oddoneout":
      return {
        kind,
        id,
        title: "",
        question: "",
        minutes: 0,
        items: [
          { text: "", image: "", odd: true },
          { text: "", image: "", odd: false },
          { text: "", image: "", odd: false },
        ],
        note: "",
      };
    case "truefalse":
      return { kind, id, title: "", minutes: 0, statements: [{ text: "", answer: true, note: "" }] };
    case "mcq":
      return {
        kind,
        id,
        title: "",
        question: "",
        image: "",
        minutes: 0,
        options: [
          { text: "", correct: true, feedback: "" },
          { text: "", correct: false, feedback: "" },
        ],
        support: "",
      };
    case "matching":
      return {
        kind,
        id,
        title: "",
        intro: "",
        minutes: 0,
        pairs: [
          { left: "", leftImage: "", right: "" },
          { left: "", leftImage: "", right: "" },
        ],
      };
    case "errormath":
      return { kind, id, title: "", minutes: 0, scenario: "", questions: [{ text: "", hint: "", answer: "" }] };
    case "solutions":
      return { kind, id, title: "Solutions vault", intro: "", items: [{ label: "", text: "" }] };
    case "annotator":
      return { kind, id, title: "", intro: "", minutes: 3, image: "", mode: "explore", pins: [] };
    case "categorysort":
      return {
        kind,
        id,
        title: "",
        intro: "",
        minutes: 0,
        bins: [{ name: "" }, { name: "" }],
        items: [{ text: "", image: "", bin: 0 }],
      };
    case "sequence":
      return {
        kind,
        id,
        title: "",
        intro: "",
        minutes: 0,
        items: [{ text: "" }, { text: "" }, { text: "" }],
      };
    case "wordtap":
      return {
        kind,
        id,
        title: "",
        intro: "",
        minutes: 0,
        mode: "tap",
        sentences: [{ text: "", targets: [] }],
        bank: [],
      };
    case "exam":
      return { kind, id, title: "Exam questions", minutes: 5, questions: [{ text: "", image: "", marks: 2, hint: "", markscheme: "" }] };
    case "linkedcards":
      return { kind, id, title: "Revision cards", intro: "", minutes: 3, card_ids: [] };
    case "ripple":
      return { kind, id, title: blockLabels[kind], minutes: 0, scenario: "", image: "", image_alt: "", questions: [{ text: "", hint: "", answer: "" }] };
    case "mystery":
      return { kind, id, title: blockLabels[kind], minutes: 0, scenario: "", image: "", image_alt: "", clues: [{ text: "" }], question: "", options: [{ text: "", feedback: "" }, { text: "", feedback: "" }], hint: "", solution: "" };
    case "evaluaterank":
      return { kind, id, title: blockLabels[kind], minutes: 0, scenario: "", image: "", image_alt: "", criterion: "", options: [{ text: "" }, { text: "" }, { text: "" }], hint: "", answer: "" };
    case "examiner":
      return { kind, id, title: blockLabels[kind], minutes: 0, scenario: "", image: "", image_alt: "", student_answer: "", criteria: [{ text: "", achieved: false, explanation: "" }], hint: "", improved_answer: "" };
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

/** Minutes allocated to a block, 0 for untimed blocks. */
export const blockMinutes = (block: WorksheetBlock): number => ("minutes" in block ? block.minutes : 0);

/** Reading sections show a gentle time guide but never get a countdown. */
export const isReadingBlock = (block: WorksheetBlock) => block.kind === "concept" || block.kind === "reveal";

/** Timed activities become tasks in the lesson task bar, in worksheet order. Reading is never timed. */
export const timedTasks = (blocks: WorksheetBlock[]) =>
  blocks
    .filter((block) => blockMinutes(block) > 0 && !isReadingBlock(block))
    .map((block) => {
      // Old lessons may still carry a "Task 3:" prefix, which students never see.
      const heading = ("title" in block && block.title.trim().replace(/^Task\s*\d+\s*[:.]\s*/i, "")) || "";
      return {
        id: block.id,
        title: heading || blockLabels[block.kind],
        minutes: blockMinutes(block),
      };
    });

/** Lesson length shown to students, always the sum of the task minutes, rounded to whole minutes. */
export const lessonMinutes = (blocks: WorksheetBlock[]): number =>
  Math.round(blocks.reduce((sum, block) => sum + blockMinutes(block), 0));

// The stored column only accepts 1 to 240, so new or untimed drafts still save.
export const storedLessonMinutes = (blocks: WorksheetBlock[]): number =>
  Math.min(240, Math.max(1, lessonMinutes(blocks)));
