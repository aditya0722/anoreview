"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowLeft, Check, Copy, MessageSquareText } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { z } from "zod";
import { Button } from "../../../components/ui/button";
import { Card, CardContent } from "../../../components/ui/card";
import { selectFeedbackSchema } from "@/src/lib/validations/feedback";
import { selectMessageSchema } from "@/src/lib/validations/message";

type Feedback = z.infer<typeof selectFeedbackSchema>;
type FeedbackMessage = z.infer<typeof selectMessageSchema>;

export default function FeedbackMessages() {
  const router = useRouter();
  const params = useParams<{ feedbackId: string }>();
  const feedbackId = Number(params.feedbackId);
  const [title, setTitle] = useState("");
  const [messages, setMessages] = useState<FeedbackMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  useEffect(() => {
    setShareUrl(`${window.location.origin}/feedback/${feedbackId}`);
  }, [feedbackId]);

  useEffect(() => {
    let cancelled = false;

    const getFeedbackMessages = async () => {
      if (!Number.isSafeInteger(feedbackId) || feedbackId <= 0) {
        setError("This feedback form could not be found.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [formsResponse, messagesResponse] = await Promise.all([
          axios.get<Feedback[]>("/api/feedback"),
          axios.get<FeedbackMessage[]>("/api/messages", {
            headers: { feedbackId: String(feedbackId) },
          }),
        ]);

        if (cancelled) return;

        const form = formsResponse.data.find((item) => item.id === feedbackId);
        if (!form) {
          setError("This feedback form could not be found.");
          return;
        }

        setTitle(form.title);
        setMessages(messagesResponse.data);
      } catch (fetchError) {
        if (cancelled) return;
        console.error("Error fetching feedback messages:", fetchError);
        setError("Could not load messages for this form. Please try again.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void getFeedbackMessages();
    return () => {
      cancelled = true;
    };
  }, [feedbackId]);

  const copyShareLink = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyError("");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (copyError) {
      console.error("Could not copy feedback link:", copyError);
      setCopyError("Could not copy the link. You can select and copy it manually.");
    }
  };

  return (
    <main className="mx-1 mb-1 flex-1 rounded-2xl border border-border bg-background px-5 py-7 sm:px-7 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <Button
          type="button"
          variant="ghost"
          className="mb-8 -ml-3 gap-2"
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft className="h-4 w-4" />
          All feedback forms
        </Button>

        <header className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Feedback messages</p>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {title || "Feedback form"}
            </h1>
          </div>
          {!loading && !error && (
            <span className="text-sm text-muted-foreground">
              {messages.length} {messages.length === 1 ? "message" : "messages"}
            </span>
          )}
        </header>

        <section className="mb-8 rounded-xl border border-border bg-muted/20 p-4 sm:p-5" aria-labelledby="share-feedback-heading">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 id="share-feedback-heading" className="text-sm font-semibold">
                Public feedback link
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Share this link so anyone can leave feedback.
              </p>
              <a
                href={shareUrl || `/feedback/${feedbackId}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block truncate text-sm text-primary underline underline-offset-4"
              >
                {shareUrl || `/feedback/${feedbackId}`}
              </a>
            </div>
            <Button
              type="button"
              variant="outline"
              className="shrink-0 gap-2"
              onClick={() => void copyShareLink()}
              disabled={!shareUrl}
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
          {copyError && (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {copyError}
            </p>
          )}
        </section>

        {loading ? (
          <p className="py-16 text-center text-sm text-muted-foreground" role="status">
            Loading messages…
          </p>
        ) : error ? (
          <p
            className="rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-8 text-center text-sm text-destructive"
            role="alert"
          >
            {error}
          </p>
        ) : messages.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {messages.map((message) => (
              <Card key={message.id} className="h-full rounded-xl">
                <CardContent className="flex h-full flex-col gap-5 p-5">
                  <p className="flex-1 whitespace-pre-wrap break-words text-sm leading-6">
                    {message.message}
                  </p>
                  <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                    {new Date(String(message.created_at)).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <MessageSquareText className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="font-medium">No messages yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Feedback submitted through this form will appear here.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
