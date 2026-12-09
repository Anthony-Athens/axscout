import Link from "next/link";

import CenteredPage from "@/components/layout/CenteredPage";
import SignupForm from "./SignupForm";

export default function SignupPage() {
  return (
    <CenteredPage
      label="Sign up"
      title="Create your account"
      description="Save favorite teams and personalize your dashboard."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-accent transition-colors hover:text-fg">
            Log in
          </Link>
        </>
      }
    >
      <SignupForm />
    </CenteredPage>
  );
}
