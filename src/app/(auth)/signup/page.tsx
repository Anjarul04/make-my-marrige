import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupPageContent />
    </Suspense>
  );
}

async function SignupPageContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  if (user) redirect(user.activeWeddingId ? "/dashboard" : "/wedding-setup");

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
