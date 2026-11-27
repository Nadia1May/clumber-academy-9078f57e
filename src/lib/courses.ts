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
    blurb: "Specification 4HB1, in three modules. A good fit for home education and adults returning to study.",
    subtitle: "Specification 4HB1. 100% written assessment, with no practical lab endorsement required. You sit the written papers as a private candidate at an exam centre.",
    level: "iGCSE Human Biology",
    board: "Edexcel",
    triple: false,
    modules: [
      { title: "The Machinery of Life", topics: ["Cells and tissues", "Biological molecules", "Movement across membranes", "Bones and muscles"] },
      { title: "Systems, Fuel & Coordination", topics: ["Nervous and hormonal coordination", "Nutrition and digestion", "Respiration", "Gas exchange", "Internal transport"] },
      { title: "Balance, Continuity & Defence", topics: ["Homeostasis and the kidneys", "Reproduction and genetics", "Microorganisms and disease"] },
    ],
  },
];

export const courseById = (id: string | undefined) => COURSES.find((course) => course.id === id);

/** Choosing a course sets the stage and exam board, and keeps the student's time preference. */
export const profileForCourse = (course: Course, current: StudentProfile | null): StudentProfile => ({
  level: course.level,
  board: course.board,
  course: course.id,
  year: current && STAGE_YEARS[course.level].includes(current.year) ? current.year : "",
  extraTime: current?.extraTime ?? "none",
});
