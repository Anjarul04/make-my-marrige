import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthShell
      variant="login"
      title="Welcome Back!"
      description="Sign in to continue planning your special day."
      footer={
        <>
          Don&apos;t have an account? <Link href="/signup">Create Account</Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
