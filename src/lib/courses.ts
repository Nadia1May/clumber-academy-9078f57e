import { STAGE_YEARS, type HubLevel } from "./worksheet-taxonomy";
import type { StudentProfile } from "./student-profile";

export type Course = {
  id: string;
  title: string;
  blurb: string;
  subtitle: string;
  level: HubLevel;
  board: string;
  triple: boolean;
  modules?: { title: string; topics: string[] }[];
  /** Year by year overview, each year split into sciences with their topic lists. */
  years?: { year: string; sciences: { title: string; topics: string[] }[] }[];
};

/** The courses a student can choose on the Student Hub. The choice is remembered in the browser profile. */
export const COURSES: Course[] = [
  {
    id: "ks3-science",
    title: "KS3 Science",
    blurb: "Years 7, 8 and 9. Biology, chemistry and physics in short, calm lessons.",
    subtitle: "Explore biology, chemistry and physics across Years 7, 8 and 9 at your own pace.",
    level: "KS3 Science",
    board: "All Boards",
    triple: false,
    years: [
      { year: "Year 7", sciences: [
        { title: "Biology", topics: ["Cells & Organisation", "Ecosystems: Relationships & Feeding"] },
        { title: "Chemistry", topics: ["The Particulate Nature of Matter", "Pure & Impure Substances", "Acids, Alkalis & Neutralisation", "The Earth, Rocks & Atmosphere"] },
        { title: "Physics", topics: ["Introduction to Forces & Balanced Motion", "Describing Motion", "Energy Stores, Fuel & Domestic Use", "Sound Waves"] },
      ] },
      { year: "Year 8", sciences: [
        { title: "Biology", topics: ["Nutrition & Digestion", "The Skeletal & Muscular Systems", "Reproduction in Plants and Humans", "Gas Exchange Systems"] },
        { title: "Chemistry", topics: ["Atoms, Elements & The Periodic Table", "Chemical Reactions"] },
        { title: "Physics", topics: ["Light Waves", "Heating & Thermal Transfers", "Electricity: Circuits & Components", "Magnetism & Electromagnetism"] },
      ] },
      { year: "Year 9", sciences: [
        { title: "Biology", topics: ["Bioenergetics: Respiration & Photosynthesis", "Genetics, DNA & Inheritance", "Evolution & Natural Selection", "Human Impact & Health"] },
        { title: "Chemistry", topics: ["The Reactivity Series & Extraction", "Energetics & Catalysts", "Earth Resources & Materials Science"] },
        { title: "Physics", topics: ["Fluids & Turning Forces", "Elasticity & Work Done", "Static Electricity & Electric Fields", "Space Physics"] },
      ] },
    ],
  },
  {
    id: "aqa-triple-science",
    title: "AQA Triple Science",
    blurb: "GCSE Biology, Chemistry and Physics as separate sciences, following the AQA specification.",
    subtitle: "GCSE Biology, Chemistry and Physics as separate sciences, one calm step at a time.",
    level: "GCSE Science",
    board: "AQA",
    triple: true,
  },
  {
    id: "igcse-human-biology",
    title: "Pearson Edexcel iGCSE Human Biology",
    blurb: "Specification 4HB1, in six modules. A good fit for home education and adults returning to study.",
    subtitle: "Specification 4HB1. 100% written assessment, with no practical lab endorsement required. You sit the written papers as a private candidate at an exam centre.",
    level: "iGCSE Human Biology",
    board: "Edexcel",
    triple: false,
    modules: [
      { title: "The Machinery of Life", topics: ["Cells and tissues", "Biological molecules", "Movement across membranes", "Bones and muscles"] },
      { title: "Nutrition and Digestion", topics: ["Nutrition and digestion"] },
      { title: "Respiration, Gas Exchange & Transport", topics: ["Respiration", "Gas exchange", "Internal transport"] },
      { title: "Coordination & Homeostasis", topics: ["Nervous and hormonal coordination", "Homeostasis and the kidneys"] },
      { title: "Reproduction & Genetics", topics: ["Reproduction and genetics"] },
      { title: "Microorganisms & Disease", topics: ["Microorganisms and disease"] },
    ],
  },
];

export const courseById = (id: string | undefined) => COURSES.find((course) => course.id === id);

export type CourseSection = { courseId: string; year: string; title: string; topics: string[] };

/** Match saved chapter names without mixing years or widening the selected topic list. */
export const chapterInSection = (chapter: { year: string; title: string }, section: CourseSection) =>
  (!section.year || chapter.year === section.year) && section.topics.some((topic) =>
    topic.trim().toLowerCase() === chapter.title.trim().toLowerCase());

/** Choosing a course sets the stage and exam board, and keeps the student's time preference. */
export const profileForCourse = (course: Course, current: StudentProfile | null): StudentProfile => ({
  level: course.level,
  board: course.board,
  course: course.id,
  year: current && STAGE_YEARS[course.level].includes(current.year) ? current.year : "",
  extraTime: current?.extraTime ?? "none",
});
