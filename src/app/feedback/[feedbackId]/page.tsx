import { Suspense } from "react";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/src/db";
import { feedback } from "@/src/db/schema/feedback";
import PublicFeedbackForm from "./public-feedback-form";

async function PublicFeedbackContent({
  params,
}: {
  params: Promise<{ feedbackId: string }>;
}) {
  const { feedbackId: feedbackIdParam } = await params;
  const feedbackId = Number(feedbackIdParam);

  if (!Number.isSafeInteger(feedbackId) || feedbackId <= 0) {
    notFound();
  }

  const [form] = await db
    .select({ id: feedback.id, title: feedback.title })
    .from(feedback)
    .where(eq(feedback.id, feedbackId))
    .execute();

  if (!form) {
    notFound();
  }

  return <PublicFeedbackForm feedbackId={form.id} title={form.title} />;
}

function FeedbackPageFallback() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted/20 px-5 py-10 sm:px-8 sm:py-14">
      <div className="w-full max-w-2xl animate-pulse rounded-2xl border border-border bg-card p-8 text-sm text-muted-foreground">
        Loading feedback form…
      </div>
    </main>
  );
}

export default function PublicFeedbackPage({
  params,
}: {
  params: Promise<{ feedbackId: string }>;
}) {
  return (
    <Suspense fallback={<FeedbackPageFallback />}>
      <PublicFeedbackContent params={params} />
    </Suspense>
  );
}
