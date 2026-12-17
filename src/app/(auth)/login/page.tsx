import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome Back!"
      description="Sign in to continue planning your perfect wedding day."
      footer={
        <>
          New to Make My Marriage? <Link href="/signup">Create an account</Link>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
