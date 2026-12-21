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
          <Image src="/images/brand-mark.jpg" alt="" width={40} height={40} />
          <span>Make My Marriage</span>
        </Link>
        <div className="dashboard-page-account">
          <span>{user.fullName}</span>
          <LogoutButton />
        </div>
      </header>

      <section
        className="dashboard-page-content"
        aria-labelledby="dashboard-heading"
      >
        <div className="dashboard-page-intro">
          <span className="dashboard-page-eyebrow">YOUR WEDDING</span>
          <h1 id="dashboard-heading">Welcome to your wedding space</h1>
          <p>Everything for your celebration, together in one place.</p>
        </div>

        <WeddingCountdownHero
          brideName={wedding.brideName}
          groomName={wedding.groomName}
          weddingDate={wedding.weddingDate}
          city={wedding.location.city}
          country={wedding.location.country}
        />

        <div className="dashboard-page-empty-state">
          <h2>Your planning journey starts here</h2>
          <p>
            Your wedding countdown is ready. Events, guests, tasks, and budget
            tools can be added to this dashboard as you plan.
          </p>
        </div>
      </section>
    </main>
  );
}
