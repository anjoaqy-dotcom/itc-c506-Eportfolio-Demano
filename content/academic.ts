import type { PeriodActivities, PeriodSlug } from "./types";
import activitiesData from "./activities.json";

export type {
  ActivityCategoryKey,
  ActivityFile,
  ActivityItem,
  PeriodActivities,
  PeriodSlug,
} from "./types";

const activitiesByPeriod: Record<PeriodSlug, PeriodActivities> = activitiesData;

export type AcademicPeriod = PeriodActivities & {
  slug: PeriodSlug;
  order: string;
  title: string;
  tagline: string;
  summary: string;
  intro: string[];
  reflection?: {
    title: string;
    paragraphs: string[];
  };
};

export const academicPeriods: Record<PeriodSlug, AcademicPeriod> = {
  prelim: {
    slug: "prelim",
    order: "01",
    title: "Prelim",
    tagline: "Foundations of Predictive Modelling",
    summary:
      "The first milestone of the semester: an introduction to predictive modelling concepts and early hands-on activities.",
    intro: [
      "The prelim period introduces the foundations of ITC C506 – Predictive Modelling. This section collects my laboratory activities, quizzes, and examination from the start of the semester.",
      "As the period progresses, completed activities will be added here with short descriptions and reflections on what I learned from each one.",
    ],
    ...activitiesByPeriod.prelim,
  },
  midterm: {
    slug: "midterm",
    order: "02",
    title: "Midterm",
    tagline: "Building Analytical Skills",
    summary:
      "The middle stretch of the course: deeper work with predictive techniques, tools, and applied datasets.",
    intro: [
      "The midterm period builds on the fundamentals from the prelim and moves toward more hands-on work with predictive techniques, tools, and datasets. This section collects my laboratory activities, quizzes, and examination from the period.",
      "Completed activities will be posted here as they are finished throughout the semester.",
    ],
    ...activitiesByPeriod.midterm,
  },
  finals: {
    slug: "finals",
    order: "03",
    title: "Finals",
    tagline: "Bringing It All Together",
    summary:
      "The final stretch: the final examination, accomplishments, and an overall reflection on the course.",
    intro: [
      "The finals period brings together everything learned throughout ITC C506 – Predictive Modelling. This section collects my laboratory activities, quizzes, final examination, and accomplishments from the last part of the semester.",
      "Once the period is complete, this page will also include my overall reflection on the course and the growth I experienced as a student.",
    ],
    ...activitiesByPeriod.finals,
    reflection: {
      title: "Overall Course Reflection",
      paragraphs: [],
    },
  },
};

export const periods: AcademicPeriod[] = [
  academicPeriods.prelim,
  academicPeriods.midterm,
  academicPeriods.finals,
];
