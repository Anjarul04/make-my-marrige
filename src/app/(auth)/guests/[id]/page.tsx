import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { GuestDetailsPanel } from "@/components/guests/guest-details-panel";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { getGuestForWedding } from "@/modules/guests/guest.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

export default function GuestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading guest details…</main>
      }
    >
      <GuestDetailsContent params={params} />
    </Suspense>
  );
}

async function GuestDetailsContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [guest, workspaces] = await Promise.all([
    getGuestForWedding(wedding.id, id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  if (!guest) notFound();
  return (
    <main className="wedding-overview-shell wedding-guests-shell">
      <WeddingWorkspaceSidebar
        active="guests"
        fullName={user.fullName}
        role={wedding.ownerId === user.id ? "Owner" : "Manager"}
      />
      <div className="wedding-overview-main">
        <WeddingWorkspaceHeader
          title="Guest Details"
          welcome="A little more about someone special to your celebration."
          fullName={user.fullName}
          activeWorkspaceId={wedding.id}
          workspaces={workspaces.map(
            ({
              id: workspaceId,
              weddingTitle,
              brideName,
              groomName,
              role,
            }) => ({
              id: workspaceId,
              title:
                weddingTitle?.trim() ||
                `The Wedding of ${brideName} & ${groomName}`,
              role,
            }),
          )}
        />
        <div className="wedding-overview-content guest-page-content">
          <GuestDetailsPanel initialGuest={guest} />
        </div>
      </div>
    </main>
  );
}
