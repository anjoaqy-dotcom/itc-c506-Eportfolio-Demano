import type { Metadata } from "next";
import { AcademicPeriodView } from "@/components/academic-period";
import { academicPeriods } from "@/content/academic";

export const metadata: Metadata = {
  title: "Finals",
  description:
    "Finals period laboratory activities, quizzes, final examination, and overall course reflection for ITC C506 – Predictive Modelling.",
};

export default function FinalsPage() {
  return <AcademicPeriodView period={academicPeriods.finals} />;
}
