import { Suspense } from "react";
import VerifyEmailForm from "../../components/verify-email-form";

async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  const { userId = "" } = await searchParams;

  return <VerifyEmailForm userId={userId} />;
}

function VerifyEmailFallback() {
  return (
    <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-10">
      <p className="text-sm text-muted-foreground" role="status">
        Loading email verification…
      </p>
    </main>
  );
}

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  return (
    <Suspense fallback={<VerifyEmailFallback />}>
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}
