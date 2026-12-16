export type PeriodSlug = "prelim" | "midterm" | "finals";

export type ActivityFile = {
  name: string;
  path: string;
  url?: string;
};

export type ActivityItem = {
  id?: string;
  title: string;
  dateAdded?: string;
  image?: string;
  alt?: string;
  files?: ActivityFile[];
};

export type ActivityCategoryKey = "labs" | "assignments" | "projects";

export type PeriodActivities = {
  labs: ActivityItem[];
  assignments: ActivityItem[];
  projects: ActivityItem[];
};
