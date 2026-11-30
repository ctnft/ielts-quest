import type { Metadata } from "next";
import { WritingDashboard } from "@/components/writing/WritingDashboard";

export const metadata: Metadata = {
  title: "Writing Kingdom",
  description: "Practise IELTS Writing Task 1 (Academic and General Training) and Task 2 with a timed editor and self-assessment.",
};

export default function WritingKingdomPage() {
  return <WritingDashboard />;
}
