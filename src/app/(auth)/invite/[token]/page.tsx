import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { InvitationPanel } from "@/components/wedding-team/invitation-panel";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { invitationTokenSchema } from "@/modules/wedding-invitations/wedding-invitation.schemas";
import { getWeddingInvitationPreview } from "@/modules/wedding-invitations/wedding-invitation.service";

export default function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <InvitationPageContent params={params} />
    </Suspense>
  );
}

async function InvitationPageContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token: untrustedToken } = await params;
  const token = invitationTokenSchema.safeParse(untrustedToken).success
    ? untrustedToken
    : "invalid";
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  const invitation =
    token === "invalid" ? null : await getWeddingInvitationPreview(token);

  return (
    <div className="wedding-setup-page wedding-editorial-page wedding-invitation-page">
      <header className="wedding-editorial-header">
        <div className="wedding-editorial-header-inner">
          <Link
            className="wedding-editorial-brand"
            href="/"
            aria-label="Make My Marriage home"
          >
            <Image
              src="/images/wedding-setup-brand.jpg"
              alt=""
              width={36}
              height={36}
              priority
            />
            <span>
              <strong>Make My Marriage</strong>
              <small>Every Moment, Beautifully Planned.</small>
            </span>
          </Link>
        </div>
      </header>
      <main className="wedding-invitation-main">
        <InvitationPanel
          token={token}
          invitation={invitation}
          user={
            user
              ? { email: user.email, activeWeddingId: user.activeWeddingId }
              : null
          }
        />
      </main>
      <footer className="wedding-invitation-footer">
        Make My Marriage · Private Wedding Workspace Invitation
      </footer>
    </div>
  );
}
