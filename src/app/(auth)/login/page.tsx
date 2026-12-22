import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  );
}

async function LoginPageContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  if (user) redirect(user.activeWeddingId ? "/dashboard" : "/wedding-setup");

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
