import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { VendorDirectory } from "@/components/vendors/vendor-directory";
import { VendorHeaderActions } from "@/components/vendors/vendor-header-actions";
import { VendorPageShell } from "@/components/vendors/vendor-page-shell";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";
import { listVendorsForWedding } from "@/modules/vendors/vendor.service";

export default function VendorsPage() {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading your vendors…</main>
      }
    >
      <VendorsPageContent />
    </Suspense>
  );
}

async function VendorsPageContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [vendors, workspaces] = await Promise.all([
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
      <VendorDirectory initialVendors={vendors} />
    </VendorPageShell>
  );
}
