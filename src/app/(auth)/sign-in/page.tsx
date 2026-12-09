"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../../components/ui/field";
import { Input } from "../../components/ui/input";
import {
  type LoginUser,
  loginUserSchema,
} from "@/src/lib/validations/users";

export default function SignInPage() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<LoginUser>({
    resolver: zodResolver(loginUserSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(data: LoginUser) {
    setSubmitError(null);

    try {
      const result = await signIn("credentials", {
        identifier: data.email,
        password: data.password,
        redirect: false,
      });

      if (!result || result.error) {
        setSubmitError(
          "We couldn't sign you in. Check your email and password, and make sure your account is verified."
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-mauve-50 px-4 py-10 ">
      <section className="w-full max-w-md" aria-labelledby="sign-in-title">
        <Card>
          <CardHeader className="gap-2 px-6 pt-6">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Welcome back
            </p>
            <CardTitle id="sign-in-title" className="text-2xl">
              Sign in to AnnoReview
            </CardTitle>
            <CardDescription>
              Enter the email and password you used when you created your account.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            <form
              id="sign-in-form"
              className="flex flex-col gap-5"
              onSubmit={form.handleSubmit(onSubmit)}
              noValidate
            >
              <FieldGroup>
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="email">Email address</FieldLabel>
                      <Input
                        {...field}
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <Input
                        {...field}
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        aria-invalid={fieldState.invalid}
                        disabled={form.formState.isSubmitting}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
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
                {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center gap-1 border-t-0 bg-transparent px-6 pb-6 pt-0 text-sm text-muted-foreground">
            <span>New to AnnoReview?</span>
            <Link
              href="/sign-up"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </CardFooter>
        </Card>
      </section>
    </main>
  );
}
