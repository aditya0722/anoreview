"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { MessageSquareText } from "lucide-react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "../components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { selectFeedbackSchema } from "@/src/lib/validations/feedback";

type Feedback = z.infer<typeof selectFeedbackSchema>;

export default function DashboardPage() {
  const router = useRouter();
  const [feedbackForms, setFeedbackForms] = useState<Feedback[]>([]);
  const [loadingForms, setLoadingForms] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getFeedbackForms = async () => {
      try {
        const response = await axios.get<Feedback[]>("/api/feedback");
        setFeedbackForms(response.data);
      } catch (fetchError) {
        console.error("Error fetching feedback forms:", fetchError);
        setError("Could not load your feedback forms. Please try again.");
      } finally {
        setLoadingForms(false);
      }
    };

    void getFeedbackForms();
  }, []);

  return (
    <main className="mx-1 mb-1 flex-1 rounded-2xl border border-border bg-background px-5 py-7 sm:px-7 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Feedback forms
            </h1>
            <p className="text-sm text-muted-foreground">
              Create and manage your anonymous feedback forms.
            </p>
          </div>
          <Button
            type="button"
            className="h-9 px-4 text-sm"
            onClick={() => router.push("/dashboard/create")}
          >
            Create form
          </Button>
        </header>

        <section className="mt-12" aria-labelledby="feedback-forms-heading">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2
              id="feedback-forms-heading"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Your feedback forms
            </h2>
            <span className="text-sm text-muted-foreground">
              {feedbackForms.length} forms
            </span>
          </div>

          {error ? (
            <p className="py-10 text-center text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : loadingForms ? (
            <p className="py-10 text-center text-sm text-muted-foreground" role="status">
              Loading your feedback forms…
            </p>
          ) : feedbackForms.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {feedbackForms.map((form) => (
                <Card
                  key={form.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`View messages for ${form.title}`}
                  onClick={() => router.push(`/dashboard/feedback/${form.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(`/dashboard/feedback/${form.id}`);
                    }
                  }}
                  className="min-h-44 cursor-pointer justify-between gap-0 rounded-xl border border-border bg-card py-0 shadow-none ring-0 transition-colors hover:border-primary/50 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <CardHeader className="gap-2 px-5 pt-5 pb-0">
                    <CardTitle className="text-sm font-semibold">
                      {form.title}
                    </CardTitle>
                  </CardHeader>
                  <CardDescription>
                    <span className="mx-4">Click to view all feedback messages</span>
                  </CardDescription>
                  <CardFooter className="mx-5 mt-4 min-h-12 justify-between border-t border-border bg-transparent px-0 py-0">
                    <span className="text-xs text-primary">View messages</span>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <section className="flex min-h-[400px] w-full flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <MessageSquareText className="h-7 w-7 text-muted-foreground" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight">
                No feedback listed
              </h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                You haven&apos;t created any feedback forms yet. Create your first
                feedback form to get started.
              </p>
              <Button
                type="button"
                className="mt-6 h-9 px-4 text-sm"
                onClick={() => router.push("/dashboard/create")}
              >
                Create form
              </Button>
            </section>
          )}
        </section>

      </div>
    </main>
  );
}
