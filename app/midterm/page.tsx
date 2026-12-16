import type { Metadata } from "next";
import { AcademicPeriodView } from "@/components/academic-period";
import { academicPeriods } from "@/content/academic";

export const metadata: Metadata = {
  title: "Midterm",
  description:
    "Midterm period laboratory activities, quizzes, and examination for ITC C506 – Predictive Modelling.",
};

export default function MidtermPage() {
  return <AcademicPeriodView period={academicPeriods.midterm} />;
}
