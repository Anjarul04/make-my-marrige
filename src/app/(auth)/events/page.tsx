import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CalendarDays, Check, Compass, MapPin, UsersRound } from "lucide-react";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { EventManager } from "@/components/events/event-manager";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

export default async function EventsPage() {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">
          Loading your wedding events…
        </main>
      }
    >
      <WeddingEventsPage />
    </Suspense>
  );
}

async function WeddingEventsPage() {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [events, workspaces] = await Promise.all([
    listEventsForWedding(wedding.id),
    getWeddingWorkspacesForUser(user.id),
  ]);

  return (
    <main className="wedding-overview-shell wedding-events-shell">
      <WeddingWorkspaceSidebar
        active="events"
        fullName={user.fullName}
        role={wedding.ownerId === user.id ? "Owner" : "Manager"}
      />
      <div className="wedding-overview-main">
        <WeddingWorkspaceHeader
          title="Wedding Events"
          welcome="Every celebration, thoughtfully planned in one place."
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
        <div className="wedding-overview-content">
          <section className="wedding-events-intro">
            <div>
              <span className="wedding-events-eyebrow">Wedding itinerary</span>
              <h2>
                {wedding.brideName} &amp; {wedding.groomName}
              </h2>
              <p>
                Plan ceremonies, family gatherings, and all the moments in
                between.
              </p>
              <span className="wedding-events-location">
                <MapPin size={15} aria-hidden="true" />{" "}
                {[wedding.location.city, wedding.location.state]
                  .filter(Boolean)
                  .join(", ") || "Wedding location"}
              </span>
            </div>
            <div className="wedding-events-date">
              <CalendarDays size={18} aria-hidden="true" />
              <span>
                <small>Wedding day</small>
                <strong>
                  {new Intl.DateTimeFormat("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  }).format(new Date(`${wedding.weddingDate}T00:00:00Z`))}
                </strong>
              </span>
            </div>
          </section>
          <EventManager
            initialEvents={events}
            weddingTimezone={wedding.timezone}
          />
        </div>
        <nav
          className="wedding-overview-mobile-nav"
          aria-label="Mobile navigation"
        >
          <Link href="/dashboard">
            <Compass size={18} aria-hidden="true" /> Overview
          </Link>
          <Link className="active" href="/events" aria-current="page">
            <CalendarDays size={18} aria-hidden="true" /> Events
          </Link>
          <a href="/dashboard#tasks">
            <Check size={18} aria-hidden="true" /> Tasks
          </a>
          <a href="/dashboard#guests">
            <UsersRound size={18} aria-hidden="true" /> Guests
          </a>
        </nav>
      </div>
    </main>
  );
}
