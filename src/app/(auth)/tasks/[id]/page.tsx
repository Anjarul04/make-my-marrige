import { Suspense } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  CircleUserRound,
  Folder,
  MapPin,
} from "lucide-react";
import { WeddingWorkspaceHeader } from "@/components/dashboard/wedding-workspace-header";
import { WeddingWorkspaceSidebar } from "@/components/dashboard/wedding-workspace-navigation";
import { TaskDetailActions } from "@/components/tasks/task-detail-actions";
import { serverEnv } from "@/config/env";
import { getCurrentUser } from "@/modules/auth/auth.service";
import { listEventsForWedding } from "@/modules/events/event.service";
import { getTaskForWedding } from "@/modules/tasks/task.service";
import {
  getWeddingForUser,
  getWeddingWorkspacesForUser,
} from "@/modules/wedding/wedding.service";

type TaskDetailContext = { params: Promise<{ id: string }> };

export default function TaskDetailsPage({ params }: TaskDetailContext) {
  return (
    <Suspense
      fallback={
        <main className="wedding-overview-loading">Loading task details…</main>
      }
    >
      <TaskDetails params={params} />
    </Suspense>
  );
}

async function TaskDetails({ params }: TaskDetailContext) {
  const cookieStore = await cookies();
  await io();
  const user = await getCurrentUser(
    cookieStore.get(serverEnv.SESSION_COOKIE_NAME)?.value,
  );
  if (!user) redirect("/login");
  if (!user.activeWeddingId) redirect("/wedding-setup");
  const wedding = await getWeddingForUser(user.id, user.activeWeddingId);
  if (!wedding) redirect("/wedding-setup");
  const { id } = await params;
  const [task, events, workspaces] = await Promise.all([
    getTaskForWedding(wedding.id, id),
    listEventsForWedding(wedding.id),
    getWeddingWorkspacesForUser(user.id),
  ]);
  if (!task) notFound();
  const event = events.find((entry) => entry.id === task.eventId);
  const categoryName: Record<string, string> = {
    venue_decoration: "Venue & Decoration",
    catering_food: "Catering & Food",
    clothing_jewellery: "Clothing & Jewellery",
    photography_videography: "Photography & Videography",
    invitations: "Invitations",
    guest_accommodation: "Guest Accommodation",
    transportation: "Transportation",
    wedding_ceremony: "Wedding Ceremony",
    entertainment: "Entertainment",
    other: "Other",
  };
  const priorityLabel = `${task.priority[0].toUpperCase()}${task.priority.slice(1)} Priority`;
  const statusLabel =
    task.status === "todo"
      ? "To Do"
      : task.status === "in_progress"
        ? "In Progress"
        : task.status[0].toUpperCase() + task.status.slice(1);
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));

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
        <div className="wedding-overview-content wedding-task-detail-content">
          <Link className="wedding-task-back" href="/tasks">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Tasks
          </Link>
          <article className="wedding-task-detail-card">
            <header className="wedding-task-detail-heading">
              <div>
                <div className="wedding-task-detail-badges">
                  <span className={`wedding-task-priority ${task.priority}`}>
                    {priorityLabel}
                  </span>
                  <span className={`wedding-task-status ${task.status}`}>
                    {statusLabel}
                  </span>
                </div>
                <h2>{task.title}</h2>
              </div>
              <TaskDetailActions id={task.id} status={task.status} />
            </header>
            {task.description ? (
              <p className="wedding-task-detail-description">
                {task.description}
              </p>
            ) : (
              <p className="wedding-task-detail-description muted">
                No description added for this task.
              </p>
            )}
            <dl className="wedding-task-detail-grid">
              <div>
                <dt>
                  <Folder size={16} aria-hidden="true" /> Category
                </dt>
                <dd>{categoryName[task.category]}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={16} aria-hidden="true" /> Due Date
                </dt>
                <dd>
                  {task.dueDate ? formatDate(task.dueDate) : "No due date"}
                </dd>
              </div>
              <div>
                <dt>
                  <CircleUserRound size={16} aria-hidden="true" /> Assigned To
                </dt>
                <dd>{task.assignedPerson || "Unassigned"}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={16} aria-hidden="true" /> Created Date
                </dt>
                <dd>{formatDate(task.createdAt.slice(0, 10))}</dd>
              </div>
              {event ? (
                <div>
                  <dt>
                    <MapPin size={16} aria-hidden="true" /> Wedding Event
                  </dt>
                  <dd>
                    {event.name} · {formatDate(event.eventDate)}
                  </dd>
                </div>
              ) : null}
            </dl>
            {task.status === "completed" ? (
              <p className="wedding-task-completed-note">
                <span>✓</span> Completed
                {task.completedAt
                  ? ` on ${formatDate(task.completedAt.slice(0, 10))}`
                  : ""}
              </p>
            ) : null}
          </article>
        </div>
      </div>
    </main>
  );
}
