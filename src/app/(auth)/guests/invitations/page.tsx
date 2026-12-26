import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { GuestInvitationComposer } from "@/components/guests/guest-invitation-composer";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import { listGuestsForWedding } from "@/modules/guests/guest.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

export default function GuestInvitationsPage({
  searchParams,
}: {
  searchParams: Promise<{ guests?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Preparing invitations…</main>
      }
    >
      <GuestInvitationsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function GuestInvitationsContent({
  searchParams,
}: {
  searchParams: Promise<{ guests?: string }>;
}) {
  const [{ guests: selected = "" }, cookieStore] = await Promise.all([
    searchParams,
    cookies(),
  ]);
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [guests, events, workspaces] = await Promise.all([
    listGuestsForWedding(wedding.id),
    listEventsForWedding(wedding.id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  const coupleNames = `${wedding.brideName} & ${wedding.groomName}`;
  const weddingLocation = [wedding.location.city, wedding.location.state]
    .filter(Boolean)
    .join(", ");
  return (
    <main className="wedding-overview-shell wedding-guests-shell">
      <WeddingWorkspaceSidebar
        active="invitations"
        fullName={user.fullName}
        role={wedding.ownerId === user.id ? "Owner" : "Manager"}
      />
      <div className="wedding-overview-main">
        <WeddingWorkspaceHeader
          title="Invitations & RSVP"
          welcome="Invite your loved ones to celebrate with you."
          fullName={user.fullName}
          activeWorkspaceId={wedding.id}
          workspaces={workspaces.map(
            ({ id, weddingTitle, brideName, groomName, role }) => ({
              id,
              title:
                weddingTitle?.trim() ||
                `The Wedding of ${brideName} & ${groomName}`,
              role,
            }),
          )}
        />
        <div className="wedding-overview-content guest-page-content">
          <GuestInvitationComposer
            guests={guests}
            events={events}
            initialGuestIds={selected.split(",").filter(Boolean)}
            coupleNames={coupleNames}
            weddingLocation={weddingLocation}
          />
        </div>
      </div>
    </main>
  );
}
