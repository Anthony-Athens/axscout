import Link from "next/link";

import CenteredPage from "@/components/layout/CenteredPage";
import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    confirmed?: string;
    error?: string;
    message?: string;
  }>;
}) {
  const params = await searchParams;
  const callbackFailed = params.error === "auth_callback_failed";
  const errorMessage = callbackFailed
    ? "We couldn\u2019t complete email confirmation. Please try logging in or request a new confirmation email."
    : params.error;

  return (
    <CenteredPage
      label="Log in"
      title="Welcome back"
      description="Log in to manage your teams and account."
      footer={
        <>
          New to AXScout?{" "}
          <Link href="/signup" className="font-semibold text-accent transition-colors hover:text-fg">
            Create an account
          </Link>
        </>
      }
    >
        {params.confirmed === "true" && (
          <p
            role="status"
            className="mb-5 rounded-lg border border-positive/30 bg-positive/10 px-4 py-3 text-sm text-positive"
          >
            Email confirmed. You can now log in.
          </p>
        )}
        {params.message && (
          <p
            role="status"
            className="mb-5 rounded-lg border border-positive/30 bg-positive/10 px-4 py-3 text-sm text-positive"
          >
            {params.message}
          </p>
        )}
        {errorMessage && (
          <p role="alert" className="mb-5 rounded-lg border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative">
            {errorMessage}
          </p>
        )}
        <LoginForm />
    </CenteredPage>
  );
}
