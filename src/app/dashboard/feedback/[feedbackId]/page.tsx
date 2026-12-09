import { Suspense } from "react";
import FeedbackMessages from "./feedback-messages";

function FeedbackMessagesLoading() {
  return (
    <main className="mx-1 mb-1 flex-1 rounded-2xl border border-border bg-background px-5 py-7 sm:px-7 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <p className="py-16 text-center text-sm text-muted-foreground" role="status">
          Loading feedback messages…
        </p>
      </div>
    </main>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={<FeedbackMessagesLoading />}>
      <FeedbackMessages />
    </Suspense>
  );
}
