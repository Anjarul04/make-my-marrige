import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { GuestListManager } from "@/components/guests/guest-list-manager";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import { listGuestsForWedding } from "@/modules/guests/guest.service";
import { listHouseholdsForWedding } from "@/modules/households/household.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

export default function GuestsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; new?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading your guests…</main>
      }
    >
      <GuestsPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function GuestsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; new?: string }>;
}) {
  const [{ edit, new: createNew }, cookieStore] = await Promise.all([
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
  const [guests, events, households, workspaces] = await Promise.all([
    listGuestsForWedding(wedding.id),
    listEventsForWedding(wedding.id),
    listHouseholdsForWedding(wedding.id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  const title =
    wedding.weddingTitle?.trim() ||
    `The Wedding of ${wedding.brideName} & ${wedding.groomName}`;
  return (
    <main className="wedding-overview-shell wedding-guests-shell">
      <WeddingWorkspaceSidebar
        active="guests"
        fullName={user.fullName}
        role={wedding.ownerId === user.id ? "Owner" : "Manager"}
      />
      <div className="wedding-overview-main">
        <WeddingWorkspaceHeader
          title="Wedding Guest List"
          welcome={title}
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
          <GuestListManager
            initialGuests={guests}
            editGuest={
              edit ? (guests.find((guest) => guest.id === edit) ?? null) : null
            }
            createNew={createNew === "1"}
            events={events.map(({ id, name, eventDate }) => ({
              id,
              name,
              eventDate,
            }))}
            initialHouseholds={households}
          />
        </div>
      </div>
    </main>
  );
}
