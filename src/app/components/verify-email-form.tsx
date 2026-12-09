"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "./ui/field";
import { Input } from "./ui/input";
import {
  type VerificationCode,
  verificationCodeSchema,
} from "@/src/lib/validations/users";

export default function VerifyEmailForm({ userId }: { userId: string }) {
  const [verified, setVerified] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const numericUserId = Number(userId);
  const hasValidUserId = Number.isSafeInteger(numericUserId) && numericUserId > 0;
  const form = useForm<VerificationCode>({
    resolver: zodResolver(verificationCodeSchema),
    defaultValues: { userId: hasValidUserId ? numericUserId : 0, verificationCode: "" },
  });

  async function onSubmit(data: VerificationCode) {
    setSubmitError(null);

    try {
      const response = await fetch("/api/verify-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result: { success?: boolean; error?: string } = await response.json();

      if (!response.ok || !result.success) {
        setSubmitError(result.error ?? "We couldn't verify your email. Please try again.");
        return;
      }

      setVerified(true);
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-10">
      <section className="w-full max-w-md" aria-labelledby="verify-email-title">
        <Card>
          <CardHeader className="gap-2 px-6 pt-6">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Email verification
            </p>
            <CardTitle id="verify-email-title" className="text-2xl">
              {verified ? "Your email is verified" : "Check your inbox"}
            </CardTitle>
            <CardDescription>
              {verified
                ? "Your account is ready. Sign in to continue to AnnoReview."
                : "Enter the six-digit code we sent to your email address. The code expires after 10 minutes."}
            </CardDescription>
          </CardHeader>

          {!verified && (
            <CardContent className="px-6 pb-6">
              {hasValidUserId ? (
                <form
                  className="flex flex-col gap-5"
                  onSubmit={form.handleSubmit(onSubmit)}
                  noValidate
                >
                  <FieldGroup>
                    <Controller
                      name="verificationCode"
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor="verificationCode">Verification code</FieldLabel>
                          <Input
                            {...field}
                            id="verificationCode"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="000000"
                            aria-invalid={fieldState.invalid}
                            disabled={form.formState.isSubmitting}
                            onChange={(event) =>
                              field.onChange(event.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                          />
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                      )}
                    />
                  </FieldGroup>

                  {submitError && (
                    <p role="alert" className="text-sm text-destructive">
                      {submitError}
                    </p>
                  )}

                  <Button
                    type="submit"
                    className="h-10 w-full text-sm"
                    disabled={form.formState.isSubmitting}
                  >
                    {form.formState.isSubmitting ? "Verifying…" : "Verify email"}
                  </Button>
                </form>
              ) : (
                <p role="alert" className="text-sm text-destructive">
                  This verification link is missing a valid account reference. Please create your account again.
                </p>
              )}
            </CardContent>
          )}

          <CardFooter className="justify-center gap-1 border-t-0 bg-transparent px-6 pb-6 pt-0 text-sm text-muted-foreground">
            {verified ? (
              <Link
                href="/sign-in"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Go to sign in
              </Link>
            ) : (
              <>
                <span>Already verified?</span>
                <Link
                  href="/sign-in"
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              </>
            )}
          </CardFooter>
        </Card>
      </section>
    </main>
  );
}
