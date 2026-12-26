import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CalendarDays, Check, Compass, MapPin, UsersRound } from "lucide-react";
import Link from "next/link";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { TaskManager } from "@/components/tasks/task-manager";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import { listTasksForWedding } from "@/modules/tasks/task.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

type TasksPageProps = {
  searchParams: Promise<{ edit?: string; new?: string }>;
};

export default function TasksPage({ searchParams }: TasksPageProps) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">
          Loading your wedding tasks…
        </main>
      }
    >
      <WeddingTasksPage searchParams={searchParams} />
    </Suspense>
  );
}

async function WeddingTasksPage({ searchParams }: TasksPageProps) {
  const cookieStore = await cookies();
  await io();
  const query = await searchParams;
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const [tasks, events, workspaces] = await Promise.all([
    listTasksForWedding(wedding.id),
    listEventsForWedding(wedding.id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  const todayParts = new Intl.DateTimeFormat("en", {
    timeZone: wedding.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const todayValues = Object.fromEntries(
    todayParts.map(({ type, value }) => [type, value]),
  );
  const today = `${todayValues.year}-${todayValues.month}-${todayValues.day}`;

  return (
    <main className="wedding-overview-shell wedding-tasks-shell">
      <WeddingWorkspaceSidebar
        active="tasks"
        fullName={user.fullName}
        role={wedding.ownerId === user.id ? "Owner" : "Manager"}
      />
      <div className="wedding-overview-main">
        <WeddingWorkspaceHeader
          title="Wedding Tasks"
          welcome="Stay organized and make every wedding preparation effortless."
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
          <section className="wedding-tasks-intro">
            <div>
              <span className="wedding-events-eyebrow">Wedding checklist</span>
              <h2>
                {wedding.brideName} &amp; {wedding.groomName}
              </h2>
              <p>
                Gather the little details and big milestones in one thoughtful
                list.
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
          <TaskManager
            initialTasks={tasks}
            events={events.map(({ id, name, eventDate }) => ({
              id,
              name,
              eventDate,
            }))}
            today={today}
            initialEditId={query.edit}
            initialCreateOpen={query.new === "1"}
          />
        </div>
        <nav
          className="wedding-overview-mobile-nav"
          aria-label="Mobile navigation"
        >
          <Link href="/dashboard">
            <Compass size={18} aria-hidden="true" /> Overview
          </Link>
          <Link href="/events">
            <CalendarDays size={18} aria-hidden="true" /> Events
          </Link>
          <Link className="active" href="/tasks" aria-current="page">
            <Check size={18} aria-hidden="true" /> Tasks
          </Link>
          <a href="/dashboard#guests">
            <UsersRound size={18} aria-hidden="true" /> Guests
          </a>
        </nav>
      </div>
    </main>
  );
}
