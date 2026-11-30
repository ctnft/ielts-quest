import type { Metadata } from "next";
import { ReviewSession } from "@/components/learning/ReviewSession";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return <ReviewSession />;
}
