import type { Metadata } from "next";
import { AcademicPeriodView } from "@/components/academic-period";
import { academicPeriods } from "@/content/academic";

export const metadata: Metadata = {
  title: "Prelim",
  description:
    "Prelim period laboratory activities, quizzes, and examination for ITC C506 – Predictive Modelling.",
};

export default function PrelimPage() {
  return <AcademicPeriodView period={academicPeriods.prelim} />;
}
