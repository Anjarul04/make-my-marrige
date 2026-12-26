import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { GuestRsvpPanel } from "@/components/guests/guest-rsvp-panel";
import { guestInvitationTokenSchema } from "@/modules/guest-invitations/guest-invitation.schemas";
import { getGuestInvitationPreview } from "@/modules/guest-invitations/guest-invitation.service";

export default function GuestRsvpPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading invitation…</main>
      }
    >
      <GuestRsvpContent params={params} />
    </Suspense>
  );
}

async function GuestRsvpContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token: untrustedToken } = await params;
  const token = guestInvitationTokenSchema.safeParse(untrustedToken).success
    ? untrustedToken
    : "invalid";
  const invitation =
    token === "invalid" ? null : await getGuestInvitationPreview(token);
  return (
    <main className="guest-rsvp-page">
      <header className="guest-rsvp-header">
        <Link className="wedding-overview-brand" href="/">
          <Image
            src="/images/wedding-setup-brand.jpg"
            alt=""
            width={40}
            height={40}
          />
          <span>
            <strong>Make My Marriage</strong>
            <small>Every Moment, Beautifully Planned.</small>
          </span>
        </Link>
      </header>
      <GuestRsvpPanel token={token} invitation={invitation} />
      <footer className="guest-rsvp-footer">
        A private wedding invitation from Make My Marriage
      </footer>
    </main>
  );
}
