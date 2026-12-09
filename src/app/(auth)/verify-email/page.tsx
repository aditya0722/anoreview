import VerifyEmailForm from "../../components/verify-email-form";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  const { userId = "" } = await searchParams;

  return <VerifyEmailForm userId={userId} />;
}
