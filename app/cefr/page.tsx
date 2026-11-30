import type { Metadata } from "next";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { CefrJourney } from "@/components/assessment/CefrJourney";

export const metadata: Metadata = { title: "CEFR Journey" };

export default function CefrRoute() {
  return (
    <AppShell>
      <CefrJourney />
    </AppShell>
  );
}
