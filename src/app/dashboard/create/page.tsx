"use client"
import Link from "next/link";
import { ArrowLeft, CircleCheck, Hash, UserRound } from "lucide-react";

import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../../components/ui/field";
import { Input } from "../../components/ui/input";
import { useState, type FormEvent } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoaderCircle } from "lucide-react";

export default function CreateFeedbackFormPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      toast.error("Add a form title", {
        description: "Enter a title before creating your feedback form.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post("/api/feedback", { title: cleanTitle });
      toast.success("Form created", {
        description: `“${cleanTitle}” is ready in your dashboard.`,
      });
      router.push("/dashboard");
    } catch (error) {
      const message = axios.isAxiosError<{ error?: string }>(error)
        ? error.response?.data?.error
        : undefined;
      toast.error("Couldn't create the form", {
        description: message ?? "Please try again in a moment.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-1 mb-1 flex-1 rounded-2xl border border-border bg-background px-5 py-7 sm:px-7 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to forms
        </Link>

        <form onSubmit={handleSubmit} noValidate>
          <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-primary">
                New form
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Create a feedback form
              </h1>
              <p className="max-w-2xl text-sm text-muted-foreground">
                Give your feedback form a clear title. It will be associated with your account.
              </p>
            </div>
            <Button
              type="submit"
              className="h-9 px-4 text-sm"
              disabled={isSubmitting}
            >
              {isSubmitting && <LoaderCircle data-icon="inline-start" className="animate-spin" />}
              {isSubmitting ? "Creating…" : "Create form"}
            </Button>
          </header>

          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="h-fit rounded-xl border border-border py-0 shadow-none ring-0">
            <CardHeader className="px-5 pt-5 pb-0">
              <CardTitle className="text-base">Form details</CardTitle>
              <CardDescription>
                Add the title people will see when they open your form.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-5 pt-5 pb-6">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="form-title">Form title</FieldLabel>
                  <Input
                    id="form-title"
                    placeholder="For example, Website experience"
                    className="h-10"
                    maxLength={255}
                    onChange={(event) => setTitle(event.target.value)}
                    value={title}
                  />
                  <FieldDescription>
                    Keep it short and easy to recognize.
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <aside className="flex flex-col gap-5">
            <Card className="rounded-xl border border-border py-0 shadow-none ring-0">
              <CardHeader className="px-5 pt-5 pb-0">
                <CardTitle className="text-base">Form info</CardTitle>
                <CardDescription>
                  These details are handled automatically.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 px-5 pt-5 pb-5">
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Hash className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium">Form ID</p>
                    <p className="text-xs leading-5 text-muted-foreground">
                      Generated automatically when the form is created.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UserRound className="size-4" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium">Owner</p>
                    <p className="text-xs leading-5 text-muted-foreground">
                      The form record is linked to its owning user ID.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/20 p-4">
              <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-xs leading-5 text-muted-foreground">
                The form title is the only detail you need to provide here.
              </p>
            </div>
          </aside>
          </div>
        </form>
      </div>
    </main>
  );
}
