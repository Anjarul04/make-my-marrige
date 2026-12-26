import { Suspense } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  ClipboardCheck,
  Compass,
  Heart,
  MapPin,
  PlusCircle,
  UsersRound,
} from "lucide-react";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import { listTasksForWedding } from "@/modules/tasks/task.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

const suggestedTasks = [
  { title: "Finalise wedding venue", due: "25 Aug - Wedding", status: "Done" },
  {
    title: "Confirm caterer",
    due: "02 Sep - Wedding & Reception",
    status: "High",
  },
  {
    title: "Complete guest list",
    due: "10 Sep - All Functions",
    status: "Medium",
  },
  {
    title: "Book wedding photographer",
    due: "18 Sep - Sangeet & Wedding",
    status: "High",
  },
  {
    title: "Finalise decoration requirements",
    due: "28 Sep - Haldi & Mehendi",
    status: "Medium",
  },
];

const sampleEvents = [
  {
    name: "Engagement / Roka",
    status: "Confirmed",
    date: "18 Oct 2026 - 6:30 PM",
    venue: "Taj Mahal Palace, Mumbai",
    guests: 120,
  },
  {
    name: "Haldi",
    status: "Planning",
    date: "10 Dec 2026 - 10:00 AM",
    venue: "Poolside Lawn, Udaipur",
    guests: 160,
  },
  {
    name: "Mehendi",
    status: "Confirmed",
    date: "10 Dec 2026 - 4:00 PM",
    venue: "Courtyard Garden, Udaipur",
    guests: 180,
  },
  {
    name: "Sangeet",
    status: "Planning",
    date: "11 Dec 2026 - 7:30 PM",
    venue: "Grand Durbar Hall, Udaipur",
    guests: 240,
  },
  {
    name: "Wedding",
    status: "Confirmed",
    date: "12 Dec 2026 - 5:00 PM",
    venue: "Lakeside Mandap, Udaipur",
    guests: 250,
  },
  {
    name: "Reception",
    status: "Planning",
    date: "13 Dec 2026 - 8:00 PM",
    venue: "Crystal Ballroom, Udaipur",
    guests: 250,
  },
];

const samplePlanning = {
  completedTasks: 18,
  totalTasks: 40,
  guestCount: 250,
  confirmedGuests: 180,
  awaitingGuests: 70,
  budgetMinor: 100_000_000,
  expensesMinor: 42_500_000,
  remainingBudgetMinor: 57_500_000,
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading your wedding…</main>
      }
    >
      <WeddingOverview />
    </Suspense>
  );
}

async function WeddingOverview() {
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
  const [weddingEvents, weddingTasks] = await Promise.all([
    listEventsForWedding(wedding.id),
    listTasksForWedding(wedding.id),
  ]);
  const overviewEvents = weddingEvents.length
    ? weddingEvents
        .filter(
          (event) => event.status === "planned" || event.status === "confirmed",
        )
        .map((event) => ({
          name: event.name,
          status:
            event.status === "confirmed"
              ? "Confirmed"
              : event.status === "completed"
                ? "Completed"
                : event.status === "cancelled"
                  ? "Cancelled"
                  : "Planning",
          date: `${formatDate(event.eventDate)}${event.startTime ? ` - ${event.startTime}` : ""}`,
          venue:
            [event.venue?.name, event.venue?.city].filter(Boolean).join(", ") ||
            "Venue to be decided",
          guests: 0,
        }))
        .slice(0, 6)
    : sampleEvents;
  const location = [wedding.location.city, wedding.location.state]
    .filter(Boolean)
    .join(", ");
  const planning = weddingTasks.length
    ? {
        ...samplePlanning,
        totalTasks: weddingTasks.length,
        completedTasks: weddingTasks.filter(
          (task) => task.status === "completed",
        ).length,
      }
    : samplePlanning;
  const dashboardTasks = weddingTasks.length
    ? weddingTasks.slice(0, 5).map((task) => ({
        title: task.title,
        due: task.dueDate
          ? `${formatDate(task.dueDate)}${task.eventId ? ` · ${weddingEvents.find((event) => event.id === task.eventId)?.name ?? "Wedding"}` : ""}`
          : "Date not set",
        status:
          task.status === "completed"
            ? "Done"
            : task.priority === "urgent" || task.priority === "high"
              ? "High"
              : task.status === "cancelled"
                ? "Cancelled"
                : "Medium",
      }))
    : suggestedTasks;

  return (
    <main className="wedding-overview-shell" id="overview">
      <WeddingWorkspaceSidebar
        active="overview"
        fullName={user.fullName}
        role={wedding.ownerId === user.id ? "Owner" : "Manager"}
      />

      <div className="wedding-overview-main">
        <WeddingWorkspaceHeader
          title="Wedding Overview"
          welcome={`Welcome back, ${user.fullName.split(" ")[0]}!`}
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
          <section
            className="wedding-overview-hero"
            aria-label="Wedding countdown and details"
          >
            <div className="wedding-overview-hero-copy">
              <span className="wedding-overview-kicker">
                <span aria-hidden="true">✣</span> The Wedding Journey
              </span>
              <h2>
                {wedding.brideName} &amp; {wedding.groomName}
              </h2>
              <div className="wedding-overview-meta">
                <span>
                  <CalendarDays size={16} aria-hidden="true" />
                  {formatDate(wedding.weddingDate)}
                </span>
                {location ? (
                  <span>
                    <MapPin size={16} aria-hidden="true" /> {location}
                  </span>
                ) : null}
              </div>
            </div>
            <div className="wedding-overview-countdown">
              <strong>{daysUntil(wedding.weddingDate)}</strong>
              <span>Days to Go</span>
            </div>
            <Image
              className="wedding-overview-hero-image"
              src="/images/wedding-setup-floral.jpg"
              alt="A garden wedding table with flowers and brass candles"
              width={420}
              height={240}
              sizes="(max-width: 760px) 100vw, 420px"
              priority
            />
          </section>

          <section
            className="wedding-overview-quick"
            aria-label="Quick actions"
          >
            <div className="wedding-overview-quick-title">
              <h2>Quick Actions</h2>
            </div>
            <div className="wedding-overview-quick-links">
              <Link className="primary" href="/events">
                <PlusCircle size={17} aria-hidden="true" /> Add Event
              </Link>
              <Link href="/guests?new=1">
                <UsersRound size={17} aria-hidden="true" /> Add Guest
              </Link>
              <Link href="/tasks?new=1">
                <ClipboardCheck size={17} aria-hidden="true" /> Create Task
              </Link>
              <a href="#budget">
                <CircleDollarSign size={17} aria-hidden="true" /> Add Expense
              </a>
            </div>
          </section>

          <section
            className="wedding-overview-metrics"
            aria-label="Key wedding metrics"
          >
            <article
              className="wedding-overview-metric"
              aria-labelledby="progress-heading"
            >
              <header>
                <div>
                  <h2 id="progress-heading">Wedding progress</h2>
                  <p>Overall planning milestones</p>
                </div>
                <strong>
                  {planning.totalTasks
                    ? Math.round(
                        (planning.completedTasks / planning.totalTasks) * 100,
                      )
                    : 0}
                  %
                </strong>
              </header>
              <div
                className="wedding-overview-progress-track"
                aria-label={`Wedding planning progress: ${planning.totalTasks ? Math.round((planning.completedTasks / planning.totalTasks) * 100) : 0} percent`}
              >
                <span
                  style={{
                    width: `${planning.totalTasks ? Math.round((planning.completedTasks / planning.totalTasks) * 100) : 0}%`,
                  }}
                />
              </div>
              <div className="wedding-overview-metric-pairs">
                <div>
                  <small>Tasks completed</small>
                  <strong>
                    {planning.completedTasks} of {planning.totalTasks}
                  </strong>
                </div>
                <div>
                  <small>Pending tasks</small>
                  <strong>
                    {planning.totalTasks - planning.completedTasks}
                  </strong>
                </div>
              </div>
            </article>

            <article
              className="wedding-overview-metric"
              id="guests"
              aria-labelledby="guests-heading"
            >
              <header>
                <div>
                  <h2 id="guests-heading">Guest overview</h2>
                  <p>RSVP counts vary by ceremony</p>
                </div>
                <strong>{samplePlanning.guestCount}</strong>
              </header>
              <div
                className="wedding-overview-rsvp-track"
                aria-label="Sample RSVP counts: 180 confirmed and 70 awaiting"
              >
                <span style={{ width: "72%" }} />
                <span style={{ width: "28%" }} />
              </div>
              <div className="wedding-overview-metric-pairs">
                <div>
                  <small>Confirmed</small>
                  <strong>{samplePlanning.confirmedGuests}</strong>
                </div>
                <div>
                  <small>Awaiting</small>
                  <strong>{samplePlanning.awaitingGuests}</strong>
                </div>
              </div>
              <Link className="wedding-overview-card-link" href="/guests">
                Manage Guest List <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>

            <article
              className="wedding-overview-metric"
              id="budget"
              aria-labelledby="budget-heading"
            >
              <header>
                <div>
                  <h2 id="budget-heading">Budget &amp; expenses</h2>
                  <p>
                    Total budget: {formatRupees(samplePlanning.budgetMinor)}
                  </p>
                </div>
                <span className="wedding-overview-budget-status">
                  42.5% spent
                </span>
              </header>
              <div
                className="wedding-overview-progress-track"
                aria-label="Sample budget usage: 42.5 percent"
              >
                <span style={{ width: "42.5%" }} />
              </div>
              <div className="wedding-overview-metric-pairs">
                <div>
                  <small>Total expenses</small>
                  <strong>{formatRupees(samplePlanning.expensesMinor)}</strong>
                </div>
                <div>
                  <small>Remaining budget</small>
                  <strong>
                    {formatRupees(samplePlanning.remainingBudgetMinor)}
                  </strong>
                </div>
              </div>
              <dl className="wedding-overview-budget-breakdown">
                <div>
                  <dt>Venue &amp; Mandap</dt>
                  <dd>₹2,10,000</dd>
                </div>
                <div>
                  <dt>Catering &amp; Hospitality</dt>
                  <dd>₹1,25,000</dd>
                </div>
                <div>
                  <dt>Photography &amp; Decor</dt>
                  <dd>₹90,000</dd>
                </div>
              </dl>
              <a className="wedding-overview-card-link" href="#budget">
                View Budget <ArrowRight size={14} aria-hidden="true" />
              </a>
            </article>
          </section>

          <div className="wedding-overview-lower-grid">
            <section
              className="wedding-overview-panel wedding-overview-events"
              id="events"
            >
              <header>
                <div>
                  <h2>Upcoming Events</h2>
                  <p>Your ceremonies &amp; custom wedding functions</p>
                </div>
                <Link href="/events">
                  View All Events <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </header>
              <div className="wedding-overview-event-list">
                {overviewEvents.map((event) => (
                  <article
                    className="wedding-overview-event-card"
                    key={event.name}
                  >
                    <div className="wedding-overview-event-title">
                      <h3>{event.name}</h3>
                      <span
                        className={
                          event.status === "Confirmed"
                            ? "confirmed"
                            : event.status === "Completed"
                              ? "completed"
                              : event.status === "Cancelled"
                                ? "cancelled"
                                : "planning"
                        }
                      >
                        {event.status}
                      </span>
                    </div>
                    <p>
                      <CalendarDays size={14} aria-hidden="true" /> {event.date}
                    </p>
                    <p>
                      <MapPin size={14} aria-hidden="true" /> {event.venue}
                    </p>
                    {event.guests > 0 ? (
                      <p>
                        <UsersRound size={14} aria-hidden="true" />{" "}
                        {event.guests} Invited Guests
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>

            <div className="wedding-overview-side-panels">
              <section className="wedding-overview-panel" id="tasks">
                <header>
                  <div>
                    <h2>Upcoming Tasks</h2>
                    <p>Suggested priorities for your week</p>
                  </div>
                  <Link href="/tasks">View All Tasks</Link>
                </header>
                <ul className="wedding-overview-task-list">
                  {dashboardTasks.map((task) => (
                    <li key={task.title}>
                      <span className="wedding-overview-task-copy">
                        <strong>{task.title}</strong>
                        <small>Due {task.due}</small>
                      </span>
                      <span
                        className={`task-status ${task.status.toLowerCase()}`}
                      >
                        {task.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="wedding-overview-panel" id="contributions">
                <header>
                  <div>
                    <h2>Contributions</h2>
                    <p>
                      Family &amp; gift contributions (separate from expenses)
                    </p>
                  </div>
                  <Heart size={18} aria-hidden="true" />
                </header>
                <div className="wedding-overview-contributions-summary">
                  <div>
                    <span>4 entries</span>
                    <small>Total received</small>
                    <strong>₹3,50,000</strong>
                  </div>
                  <div className="wedding-overview-recent-activity">
                    <strong>Recent Activity</strong>
                    <span>
                      Sharma Family <small>12 Aug 2026</small>
                      <b>+₹2,00,000</b>
                    </span>
                    <span>
                      Mehta Family <small>10 Aug 2026</small>
                      <b>+₹1,50,000</b>
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
        <nav
          className="wedding-overview-mobile-nav"
          aria-label="Mobile navigation"
        >
          <a className="active" href="#overview">
            <Compass size={18} aria-hidden="true" /> Overview
          </a>
          <Link href="/events">
            <CalendarDays size={18} aria-hidden="true" /> Events
          </Link>
          <Link href="/tasks">
            <ClipboardCheck size={18} aria-hidden="true" /> Tasks
          </Link>
          <Link href="/guests">
            <UsersRound size={18} aria-hidden="true" /> Guests
          </Link>
        </nav>
      </div>
    </main>
  );
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function daysUntil(date: string) {
  const target = new Date(`${date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.max(
    0,
    Math.ceil((target.getTime() - today.getTime()) / 86_400_000),
  );
}

function formatRupees(amountMinor: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountMinor / 100);
}
