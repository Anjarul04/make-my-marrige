import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <AuthShell
      variant="signup"
      title="Start Your Wedding Journey"
      description="Create your account and bring every wedding detail together."
      footer={
        <>
          Already have an account? <Link href="/login">Sign In</Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
