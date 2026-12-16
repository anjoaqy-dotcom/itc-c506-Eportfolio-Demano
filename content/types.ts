export type PeriodSlug = "prelim" | "midterm" | "finals";

export type ActivityItem = {
  id?: string;
  title: string;
  dateAdded?: string;
  image?: string;
  alt?: string;
};

export type ActivityCategoryKey = "labs" | "assignments" | "projects";

export type PeriodActivities = {
  labs: ActivityItem[];
  assignments: ActivityItem[];
  projects: ActivityItem[];
};
