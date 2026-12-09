"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import axios from "axios";
import { cn } from "cn";
import {
  ArrowUpRight,
  Check,
  CircleCheck,
  LoaderCircle,
  MessageSquareText,
  WandSparkles,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "../../components/ui/field";

type SuggestionState = "idle" | "loading" | "ready" | "error";
const MIN_SUGGESTION_LENGTH = 10;

function FeedbackSuggestionIllustration() {
  return (
    <svg
      viewBox="0 0 460 310"
      role="img"
      aria-label="An AI assistant turns a feedback draft into a clearer suggestion"
      className="w-full max-w-xl self-center overflow-visible"
    >
      <defs>
        <linearGradient id="feedback-illustration-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
        </linearGradient>
        <filter id="feedback-illustration-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="var(--foreground)" floodOpacity="0.08" />
        </filter>
      </defs>

      <circle cx="230" cy="155" r="135" fill="url(#feedback-illustration-glow)" />
      <path
        d="M87 254c43 24 105 31 160 14 43-13 78-39 106-75"
        fill="none"
        stroke="var(--primary)"
        strokeDasharray="4 8"
        strokeLinecap="round"
        strokeOpacity="0.35"
        strokeWidth="2"
      />

      <g filter="url(#feedback-illustration-shadow)">
        <rect x="43" y="35" width="278" height="185" rx="22" fill="var(--card)" stroke="var(--border)" />
        <rect x="64" y="56" width="36" height="36" rx="12" fill="var(--primary)" fillOpacity="0.1" />
        <path d="M75 67h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 4v-4h-4a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z" fill="none" stroke="var(--primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        <text x="111" y="78" fill="var(--muted-foreground)" fontSize="12" fontWeight="600">YOUR DRAFT</text>
        <rect x="65" y="113" width="220" height="8" rx="4" fill="var(--muted)" />
        <rect x="65" y="132" width="190" height="8" rx="4" fill="var(--muted)" />
        <rect x="65" y="151" width="208" height="8" rx="4" fill="var(--muted)" />
        <rect x="65" y="179" width="91" height="22" rx="11" fill="var(--primary)" fillOpacity="0.09" />
        <text x="80" y="194" fill="var(--primary)" fontSize="10" fontWeight="600">YOUR WORDS</text>
      </g>

      <path d="M315 116c20 0 30 9 30 25v19" fill="none" stroke="var(--primary)" strokeLinecap="round" strokeWidth="2" />
      <path d="m338 155 7 8 7-8" fill="none" stroke="var(--primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />

      <g filter="url(#feedback-illustration-shadow)">
        <rect x="162" y="163" width="255" height="112" rx="20" fill="var(--card)" stroke="var(--primary)" strokeOpacity="0.32" strokeWidth="1.5" />
        <rect x="181" y="181" width="31" height="31" rx="10" fill="var(--primary)" fillOpacity="0.1" />
        <path d="m196.5 186 2.6 6.2 6.2 2.6-6.2 2.6-2.6 6.2-2.6-6.2-6.2-2.6 6.2-2.6 2.6-6.2Z" fill="var(--primary)" />
        <text x="221" y="201" fill="var(--foreground)" fontSize="12" fontWeight="600">AI SUGGESTION</text>
        <rect x="182" y="226" width="204" height="7" rx="3.5" fill="var(--primary)" fillOpacity="0.19" />
        <rect x="182" y="243" width="166" height="7" rx="3.5" fill="var(--primary)" fillOpacity="0.12" />
      </g>

      <circle cx="385" cy="56" r="19" fill="var(--background)" stroke="var(--border)" />
      <path d="m385 44 3.2 7.8L396 55l-7.8 3.2L385 66l-3.2-7.8L374 55l7.8-3.2L385 44Z" fill="var(--primary)" fillOpacity="0.75" />
    </svg>
  );
}

export default function PublicFeedbackForm({
  feedbackId,
  title,
}: {
  feedbackId: number;
  title: string;
}) {
  const [message, setMessage] = useState("");
  const [suggestionState, setSuggestionState] = useState<SuggestionState>("idle");
  const [suggestionError, setSuggestionError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const activeSuggestionRequest = useRef<AbortController | null>(null);
  const originalDraft = useRef("");

  useEffect(() => {
    return () => activeSuggestionRequest.current?.abort();
  }, []);

  const generateSuggestion = async () => {
    const draft = message.trim();
    if (draft.length < MIN_SUGGESTION_LENGTH || submitting) return;

    activeSuggestionRequest.current?.abort();
    const controller = new AbortController();
    activeSuggestionRequest.current = controller;
    originalDraft.current = draft;
    setSuggestionError("");
    setSuggestionState("loading");

    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: draft }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Suggestion request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let generatedSuggestion = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        generatedSuggestion += decoder.decode(value, { stream: true });
        setMessage(generatedSuggestion);
      }

      generatedSuggestion += decoder.decode();
      const finalSuggestion = generatedSuggestion.trim();
      setMessage(finalSuggestion || originalDraft.current);
      setSuggestionState(finalSuggestion ? "ready" : "error");
      if (!finalSuggestion) {
        setSuggestionError("No suggestion came back. Please try again.");
      }
    } catch (suggestionRequestError) {
      if (controller.signal.aborted) return;
      console.error("Error generating feedback suggestion:", suggestionRequestError);
      setMessage(originalDraft.current);
      setSuggestionError("The writing suggestion could not be generated. Please try again.");
      setSuggestionState("error");
    } finally {
      if (activeSuggestionRequest.current === controller) {
        activeSuggestionRequest.current = null;
      }
    }
  };

  const handleMessageChange = (value: string) => {
    activeSuggestionRequest.current?.abort();
    activeSuggestionRequest.current = null;
    setMessage(value);
    setError("");
    setSuggestionError("");
    setSuggestionState("idle");
    originalDraft.current = "";
  };

  const restoreOriginalDraft = () => {
    if (originalDraft.current) {
      handleMessageChange(originalDraft.current);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (suggestionState === "loading") return;
    const cleanMessage = message.trim();

    if (!cleanMessage) {
      setError("Write a message before submitting.");
      return;
    }

    activeSuggestionRequest.current?.abort();
    activeSuggestionRequest.current = null;
    setSubmitting(true);
    setSuggestionState("idle");
    setError("");

    try {
      await axios.post("/api/messages", {
        feedbackId,
        message: cleanMessage,
      });
      setSubmitted(true);
      setMessage("");
    } catch (submitError) {
      console.error("Error submitting feedback:", submitError);
      setError("Your message could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-muted/20 px-5 py-10 sm:px-8 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 size-[34rem] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <section className="flex flex-col gap-6 py-2">
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Help make things
              <span className="text-primary"> better.</span>
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground">
              Your honest thoughts help shape what comes next. Share what worked,
              what could improve, or anything you think is worth mentioning.
            </p>
          </div>

          <FeedbackSuggestionIllustration />

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CircleCheck className="size-4 text-primary" aria-hidden="true" />
            Your response is submitted anonymously
          </div>
        </section>

        <Card className="w-full rounded-2xl border-border/80 bg-card shadow-xl shadow-foreground/5">
          <CardHeader className="gap-3 border-b border-border/70 p-6 sm:p-8">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquareText className="size-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-2">
              <CardDescription>Share your thoughts</CardDescription>
              <CardTitle className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {title}
              </CardTitle>
            </div>
          </CardHeader>

          <CardContent className="p-6 sm:p-8">
            {submitted ? (
              <div className="flex flex-col items-start gap-5 rounded-xl border border-primary/20 bg-primary/5 p-6">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h2 className="text-lg font-semibold">Thank you for your feedback</h2>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Your response has been sent anonymously.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmitted(false)}
                >
                  Send another response
                  <ArrowUpRight data-icon="inline-end" />
                </Button>
              </div>
            ) : (
              <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                <FieldGroup>
                  <Field data-invalid={Boolean(error)}>
                    <FieldLabel htmlFor="feedback-message" className="text-sm font-semibold">
                      Your message
                    </FieldLabel>
                    <div className="relative">
                      <textarea
                        id="feedback-message"
                        value={message}
                        onChange={(event) => handleMessageChange(event.target.value)}
                        maxLength={1000}
                        rows={8}
                        placeholder="Start with what stood out to you…"
                        aria-invalid={Boolean(error)}
                        aria-busy={suggestionState === "loading"}
                        disabled={suggestionState === "loading"}
                        className={cn(
                          "w-full resize-y rounded-xl border border-input bg-background px-4 py-3 pb-14 text-sm leading-6 outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-wait disabled:opacity-90",
                          message.trim().length >= MIN_SUGGESTION_LENGTH && "pt-14 pr-40"
                        )}
                        required
                      />
                      {message.trim().length >= MIN_SUGGESTION_LENGTH && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="absolute right-3 top-3 rounded-full bg-background/95 shadow-sm backdrop-blur"
                          onClick={() => void generateSuggestion()}
                          disabled={suggestionState === "loading" || submitting}
                          aria-label={suggestionState === "loading" ? "Gemini is refining your draft" : "Get AI help with your draft"}
                        >
                          {suggestionState === "loading" ? (
                            <LoaderCircle className="animate-spin" data-icon="inline-start" />
                          ) : (
                            <WandSparkles data-icon="inline-start" />
                          )}
                          {suggestionState === "loading"
                            ? "Generating…"
                            : suggestionState === "error"
                              ? "Try again"
                              : suggestionState === "ready"
                                ? "Regenerate"
                                : "Get AI help"}
                        </Button>
                      )}
                      {suggestionState === "loading" && (
                        <span className="sr-only" role="status" aria-live="polite">
                          Gemini is refining your words.
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <FieldDescription>
                        Your feedback stays anonymous.
                      </FieldDescription>
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {message.length}/1000
                      </span>
                    </div>
                  </Field>
                </FieldGroup>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    {message.trim().length < MIN_SUGGESTION_LENGTH
                      ? `Write ${MIN_SUGGESTION_LENGTH - message.trim().length} more characters to get AI help.`
                      : "Click Get AI help inside the textbox to refine your draft."}
                  </p>
                  {suggestionState === "ready" && originalDraft.current && (
                    <Button type="button" variant="ghost" onClick={restoreOriginalDraft}>
                      Restore original
                    </Button>
                  )}
                </div>

                {suggestionState === "error" && (
                  <p className="text-sm text-destructive" role="alert">
                    {suggestionError}
                  </p>
                )}

                {error && (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}

                <CardFooter className="flex flex-col gap-3 border-t border-border/70 px-0 pb-0 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-5 text-muted-foreground">
                    By submitting, you agree to share this response with the form owner.
                  </p>
                  <Button type="submit" disabled={submitting || suggestionState === "loading"} className="h-10 w-full px-5 sm:w-auto">
                    {submitting ? "Submitting…" : "Send feedback"}
                    {!submitting && <ArrowUpRight data-icon="inline-end" />}
                  </Button>
                </CardFooter>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
