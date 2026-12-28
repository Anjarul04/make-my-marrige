import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { VendorDrawer } from "@/components/vendors/vendor-drawer";
import { VendorDirectory } from "@/components/vendors/vendor-directory";
import { VendorHeaderActions } from "@/components/vendors/vendor-header-actions";
import { VendorPageShell } from "@/components/vendors/vendor-page-shell";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import { listVendorsForWedding } from "@/modules/vendors/vendor.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

export default function AddVendorPage() {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading vendor form…</main>
      }
    >
      <AddVendorPageContent />
    </Suspense>
  );
}

async function AddVendorPageContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [events, vendors, workspaces] = await Promise.all([
    listEventsForWedding(wedding.id),
    listVendorsForWedding(wedding.id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  return (
    <VendorPageShell
      fullName={user.fullName}
      userId={user.id}
      wedding={wedding}
      workspaces={workspaces}
      headerActions={<VendorHeaderActions vendors={vendors} />}
    >
      <div className="vendor-directory-underlay" aria-hidden="true">
        <VendorDirectory initialVendors={vendors} />
      </div>
      <VendorDrawer
        events={events.map(({ id, name, eventDate }) => ({
          id,
          name,
          eventDate,
        }))}
      />
    </VendorPageShell>
  );
}
