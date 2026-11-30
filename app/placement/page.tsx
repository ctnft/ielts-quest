import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicForm } from "@/content/protected";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { PlacementFlow } from "@/components/assessment/PlacementFlow";

export const metadata: Metadata = { title: "Placement test" };

/** Placement items are protected: this Server Component sends only the key-free projection. */
export default function PlacementRoute() {
  const reading = getPublicForm("placement-reading");
  const listening = getPublicForm("placement-listening");
  if (!reading || !listening) notFound();
  return (
    <AppShell>
      <PlacementFlow reading={reading} listening={listening} />
    </AppShell>
  );
}
