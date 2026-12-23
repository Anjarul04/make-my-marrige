import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { WeddingCountdownHero } from "@/components/dashboard/wedding-countdown-hero";
import { WorkspaceSwitcher } from "@/components/dashboard/workspace-switcher";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="dashboard-page">
          <p>Loading your wedding…</p>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );

  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");

  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const workspaces = await getWeddingWorkspacesForUser(user.id);

  return (
    <main className="dashboard-page">
      <header className="dashboard-page-header">
        <Link
          className="dashboard-page-brand"
          href="/"
          aria-label="Make My Marriage home"
        >
          <Image
            src="/images/wedding-setup-brand.jpg"
            alt=""
            width={36}
            height={36}
          />
          <span className="dashboard-page-brand-copy">
            <strong>Make My Marriage</strong>
            <small>Wedding Workspace</small>
          </span>
        </Link>
        <WorkspaceSwitcher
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
        <div className="dashboard-page-account">
          <span>{user.fullName}</span>
          <span className="dashboard-page-admin">ADMIN</span>
          <LogoutButton />
        </div>
      </header>

      <section
        className="dashboard-page-content"
        aria-labelledby="hero-couple-names"
      >
        <div className="dashboard-page-countdown-stack">
          <WeddingCountdownHero
            brideName={wedding.brideName}
            groomName={wedding.groomName}
            weddingTitle={wedding.weddingTitle}
            weddingDate={wedding.weddingDate}
            city={wedding.location.city}
            state={wedding.location.state}
            timezone={wedding.timezone}
          />
          {wedding.ownerId === user.id ? (
            <div className="dashboard-page-team-actions">
              <Link className="dashboard-page-edit-link" href="/wedding/team">
                Manage Wedding Team
              </Link>
              <Link className="dashboard-page-edit-link" href="/wedding/edit">
                Edit Wedding Details
              </Link>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
