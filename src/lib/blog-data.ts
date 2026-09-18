import revisionImage from "@/assets/revision-cards.jpg";
import cellsImage from "@/assets/cell-biology.jpg";

export const posts = [
  {
    slug: "revision-without-overwhelm",
    title: "Revision without overwhelm",
    category: "Study skills",
    excerpt: "A calm, flexible way to make revision feel smaller, clearer and more achievable.",
    image: revisionImage,
    alt: "Organised biology revision cards, notebook and leaf specimen",
    content: [
      "Revision does not need to mean long hours, rigid timetables or trying to cover everything at once. For many neurodivergent learners, a smaller and more flexible starting point is much easier to return to.",
      "Choose one clearly defined task, such as explaining a single diagram or answering three questions. Keep the materials you need visible, remove anything unrelated, and decide what ‘enough for today’ looks like before you begin.",
      "A good revision plan should support the learner rather than become another test. Rest, movement and changing approach are useful parts of learning, not signs that something has gone wrong.",
    ],
  },
  {
    slug: "making-cell-biology-click",
    title: "Making cell biology click",
    category: "GCSE Biology",
    excerpt: "Use comparison, drawing and simple prompts to build a connected understanding of cells.",
    image: cellsImage,
    alt: "Editorial illustration of a microscope, cells, chromosomes and notebook",
    content: [
      "Cell biology contains many new words, but the ideas become easier when they are connected. Start by comparing structures rather than learning each definition in isolation.",
      "Draw a simple plant cell and animal cell side by side. Add one label at a time, then say what that structure does in your own words. Accuracy can come after the first rough explanation.",
      "When a topic feels stuck, change the format: speak it, sketch it, sort cards or explain it to someone else. Different routes into the same idea can make recall more reliable.",
    ],
  },
] as const;

export type BlogPost = (typeof posts)[number];