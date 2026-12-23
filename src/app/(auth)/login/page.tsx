import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { invitationTokenSchema } from "@/modules/wedding-invitations/wedding-invitation.schemas";
import { getWeddingInvitationPreview } from "@/modules/wedding-invitations/wedding-invitation.service";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  const { invite: untrustedInvite } = await searchParams;
  const inviteToken = invitationTokenSchema.safeParse(untrustedInvite).success
    ? untrustedInvite
    : undefined;
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  if (user) {
    redirect(
      inviteToken
        ? `/invite/${inviteToken}`
        : user.activeWeddingId
          ? "/dashboard"
          : "/wedding-setup",
    );
  }

  const invitation = inviteToken
    ? await getWeddingInvitationPreview(inviteToken)
    : null;

  return (
    <AuthShell
      variant="login"
      title="Welcome Back!"
      description="Sign in to continue planning your special day."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href={inviteToken ? `/signup?invite=${inviteToken}` : "/signup"}
          >
            Create Account
          </Link>
        </>
      }
    >
      <LoginForm inviteToken={inviteToken} inviteEmail={invitation?.email} />
    </AuthShell>
  );
}
