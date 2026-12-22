import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { WeddingCountdownHero } from "@/components/dashboard/wedding-countdown-hero";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { getWeddingForOwner } from "@/modules/wedding/wedding.service";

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

  const wedding = await getWeddingForOwner(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");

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
          <Link className="dashboard-page-edit-link" href="/wedding/edit">
            Edit Wedding Details
          </Link>
        </div>
      </section>
    </main>
  );
}
