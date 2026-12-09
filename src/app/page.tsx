import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox, Link2, WandSparkles } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";

const steps = [
  {
    number: "01",
    icon: Link2,
    title: "Create and share",
    description:
      "Make a feedback form in a few moments, then share its public link with your community.",
  },
  {
    number: "02",
    icon: WandSparkles,
    title: "Make it easy to respond",
    description:
      "People can leave feedback without signing up. Optional AI help can make a draft clearer while keeping their meaning.",
  },
  {
    number: "03",
    icon: Inbox,
    title: "Read every response",
    description:
      "See each message together in your dashboard and use what you learn to make the next experience better.",
  },
];

export const metadata: Metadata = {
  title: "AnnoReview — Anonymous feedback that makes things better",
  description:
    "Create a feedback form, share it with anyone, and hear honest responses without requiring respondents to sign up.",
};

export default function Home() {
  return (
    <main className="flex-1">
      <section
        className="relative isolate overflow-hidden bg-background"
        aria-labelledby="hero-heading"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-36 size-[34rem] rounded-full bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-56 left-0 size-[30rem] rounded-full bg-primary/5 blur-3xl"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="hero-background-message hero-message-incoming absolute left-[7%] top-[20%] w-[min(76vw,330px)] rounded-2xl border border-border/80 bg-background/85 p-4 text-foreground shadow-xl shadow-primary/5 backdrop-blur-[2px] sm:p-5">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Incoming message
            </p>
            <p className="text-sm leading-6 sm:text-base">
              Could you make the first visit feel a little simpler?
            </p>
          </div>

          <div className="hero-background-message hero-message-outgoing absolute bottom-[18%] right-[7%] w-[min(78vw,350px)] rounded-2xl border border-foreground/80 bg-foreground/90 p-4 text-background shadow-xl shadow-foreground/10 backdrop-blur-[2px] sm:p-5">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-background/65">
              Thoughtful reply
            </p>
            <p className="text-sm leading-6 sm:text-base">
              Absolutely. We’ll make the next step clearer.
            </p>
          </div>

          <div className="absolute left-1/2 top-1/2 aspect-[1.65/1] w-[min(88vw,1080px)] -translate-x-1/2 -translate-y-1/2 rounded-[42px] border border-primary/30 bg-primary/[0.015]">
            <div className="absolute inset-5 rounded-[32px] border border-border/70" />
          </div>
        </div>

        <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1520px] items-center justify-center px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-20">
          <div className="flex max-w-4xl flex-col items-center gap-8 text-center">
            <div className="flex flex-col gap-5">
              <h1
                id="hero-heading"
                className="max-w-5xl text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-7xl"
              >
                Make room for
                <span className="text-primary"> honest feedback.</span>
              </h1>
              <p className="mx-auto max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Create a form, share it with anyone, and hear what people really think.
                No sign-up needed to respond.
              </p>
            </div>

            <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/sign-up"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Create your first form
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="#about"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        id="about"
        className="scroll-mt-20 border-t border-border/70 bg-muted/30"
        aria-labelledby="about-heading"
      >
        <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="mb-10 grid gap-5 sm:mb-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                About AnnoReview
              </p>
              <h2
                id="about-heading"
                className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                From a shared link to a better next step.
              </h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              AnnoReview gives teams a simple way to ask, listen, and learn. Respondents can
              share candid feedback without creating an account, and owners can review every
              message in one place.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <Card
                  key={step.number}
                  className="rounded-2xl border-border/70 bg-background shadow-none"
                >
                  <CardHeader className="gap-5 p-5 sm:p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold tracking-[0.16em] text-muted-foreground/70">
                        {step.number}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2">
                      <CardTitle className="text-base font-semibold">
                        {step.title}
                      </CardTitle>
                      <CardDescription className="text-sm leading-6">
                        {step.description}
                      </CardDescription>
                    </div>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
