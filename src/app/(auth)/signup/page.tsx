import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { invitationTokenSchema } from "@/modules/wedding-invitations/wedding-invitation.schemas";
import { getWeddingInvitationPreview } from "@/modules/wedding-invitations/wedding-invitation.service";

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <SignupPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupPageContent({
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
  if (inviteToken && (!invitation || invitation.status !== "pending")) {
    redirect(`/invite/${inviteToken}`);
  }

  return (
    <AuthShell
      variant="signup"
      title="Start Your Wedding Journey"
      description="Create your account and bring every wedding detail together."
      footer={
        <>
          Already have an account?{" "}
          <Link href={inviteToken ? `/login?invite=${inviteToken}` : "/login"}>
            Sign In
          </Link>
        </>
      }
    >
      <SignupForm inviteToken={inviteToken} inviteEmail={invitation?.email} />
    </AuthShell>
  );
}
