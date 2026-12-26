"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheck,
  Clock3,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

type TaskCategory =
  | "venue_decoration"
  | "catering_food"
  | "clothing_jewellery"
  | "photography_videography"
  | "invitations"
  | "guest_accommodation"
  | "transportation"
  | "wedding_ceremony"
  | "entertainment"
  | "other";
type TaskPriority = "low" | "medium" | "high" | "urgent";
type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled";
type WeddingTask = {
  id: string;
  eventId: string | null;
  title: string;
  category: TaskCategory;
  description?: string;
  assignedPerson?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
type EventOption = { id: string; name: string; eventDate: string };
type TaskFilter = "all" | "todo" | "in_progress" | "completed" | "overdue";

const categories = [
  ["venue_decoration", "Venue & Decoration"],
  ["catering_food", "Catering & Food"],
  ["clothing_jewellery", "Clothing & Jewellery"],
  ["photography_videography", "Photography & Videography"],
  ["invitations", "Invitations"],
  ["guest_accommodation", "Guest Accommodation"],
  ["transportation", "Transportation"],
  ["wedding_ceremony", "Wedding Ceremony"],
  ["entertainment", "Entertainment"],
  ["other", "Other"],
] as const;
const categoryNames = Object.fromEntries(categories) as Record<
  TaskCategory,
  string
>;
const formSchema = z
  .object({
    title: z.string().trim().min(1, "Please enter a task title.").max(160),
    description: z.string().max(2000),
    category: z.enum([
      "venue_decoration",
      "catering_food",
      "clothing_jewellery",
      "photography_videography",
      "invitations",
      "guest_accommodation",
      "transportation",
      "wedding_ceremony",
      "entertainment",
      "other",
    ]),
    dueDate: z.string().min(1, "Please select a due date."),
    priority: z.enum(["low", "medium", "high", "urgent"]),
    status: z.enum(["todo", "in_progress", "completed", "cancelled"]),
    assignedPerson: z.string().max(120),
    eventId: z.string(),
  })
  .superRefine((value, context) => {
    const date = new Date(`${value.dueDate}T00:00:00Z`);
    if (
      !value.dueDate ||
      Number.isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== value.dueDate
    ) {
      context.addIssue({
        code: "custom",
        path: ["dueDate"],
        message: "Choose a real calendar date.",
      });
    }
  });
type TaskFormValues = z.infer<typeof formSchema>;
type PriorityFilter = "all" | TaskPriority;

function emptyTask(): TaskFormValues {
  return {
    title: "",
    description: "",
    category: "venue_decoration",
    dueDate: "",
    priority: "medium",
    status: "todo",
    assignedPerson: "",
    eventId: "",
  };
}

function formatDate(value?: string) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function priorityLabel(value: TaskPriority) {
  return `${value[0].toUpperCase()}${value.slice(1)} Priority`;
}

function taskStatusLabel(status: TaskStatus) {
  return status === "todo"
    ? "To Do"
    : status === "in_progress"
      ? "In Progress"
      : status[0].toUpperCase() + status.slice(1);
}

function isTaskOverdue(task: WeddingTask, today: string) {
  return Boolean(
    task.dueDate &&
    task.dueDate < today &&
    task.status !== "completed" &&
    task.status !== "cancelled",
  );
}

function taskFormValues(task: WeddingTask): TaskFormValues {
  return {
    title: task.title,
    description: task.description ?? "",
    category: task.category,
    dueDate: task.dueDate ?? "",
    priority: task.priority,
    status: task.status,
    assignedPerson: task.assignedPerson ?? "",
    eventId: task.eventId ?? "",
  };
}

export function TaskManager({
  initialTasks,
  events,
  today,
  initialEditId,
  initialCreateOpen = false,
}: {
  initialTasks: WeddingTask[];
  events: EventOption[];
  today: string;
  initialEditId?: string;
  initialCreateOpen?: boolean;
}) {
  const initialEditTask = initialEditId
    ? (initialTasks.find((task) => task.id === initialEditId) ?? null)
    : null;
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | "all">(
    "all",
  );
  const [sort, setSort] = useState<
    "soonest" | "latest" | "priority_high" | "priority_low"
  >("soonest");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(
    initialCreateOpen || Boolean(initialEditTask),
  );
  const [editing, setEditing] = useState<WeddingTask | null>(initialEditTask);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error">("success");
  const [busy, setBusy] = useState(false);
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialEditTask
      ? taskFormValues(initialEditTask)
      : emptyTask(),
    mode: "onTouched",
  });

  const visibleTasks = useMemo(() => {
    const priorityRank: Record<TaskPriority, number> = {
      urgent: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    return [...tasks]
      .filter(
        (task) =>
          filter === "all" ||
          (filter === "overdue"
            ? isTaskOverdue(task, today)
            : task.status === filter),
      )
      .filter(
        (task) => priorityFilter === "all" || task.priority === priorityFilter,
      )
      .filter(
        (task) => categoryFilter === "all" || task.category === categoryFilter,
      )
      .filter((task) =>
        `${task.title} ${task.description ?? ""} ${task.assignedPerson ?? ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
      )
      .sort((a, b) => {
        if (sort === "priority_high")
          return priorityRank[a.priority] - priorityRank[b.priority];
        if (sort === "priority_low")
          return priorityRank[b.priority] - priorityRank[a.priority];
        const aDate = a.dueDate ?? "9999-12-31";
        const bDate = b.dueDate ?? "9999-12-31";
        return sort === "soonest"
          ? aDate.localeCompare(bDate)
          : bDate.localeCompare(aDate);
      });
  }, [tasks, filter, priorityFilter, categoryFilter, search, sort, today]);

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    if (initialEditId || initialCreateOpen) {
      window.history.replaceState({}, "", "/tasks");
    }
  }

  function openCreate() {
    setEditing(null);
    form.reset(emptyTask());
    setNotice("");
    setFormOpen(true);
  }

  function openEdit(task: WeddingTask) {
    setEditing(task);
    form.reset(taskFormValues(task));
    setNotice("");
    setFormOpen(true);
  }

  async function saveTask(values: TaskFormValues) {
    setBusy(true);
    setNotice("");
    const payload = {
      title: values.title,
      category: values.category,
      description: values.description || null,
      eventId: values.eventId || null,
      assignedPerson: values.assignedPerson || null,
      dueDate: values.dueDate || null,
      priority: values.priority,
      status: values.status,
    };
    try {
      const response = await fetch(
        editing ? `/api/v1/tasks/${editing.id}` : "/api/v1/tasks",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify(payload),
        },
      );
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { task?: WeddingTask };
      } | null;
      if (!response.ok || !result?.success || !result.data?.task) {
        setNoticeType("error");
        setNotice(
          result?.message ?? "We couldn’t save this task. Please try again.",
        );
        return;
      }
      const updated = result.data.task;
      setTasks((current) =>
        editing
          ? current.map((task) => (task.id === editing.id ? updated : task))
          : [...current, updated],
      );
      closeForm();
      setNoticeType("success");
      setNotice(
        editing ? "Task updated successfully." : "Task created successfully.",
      );
    } catch {
      setNoticeType("error");
      setNotice(
        "We couldn’t reach the server. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(task: WeddingTask, status: TaskStatus) {
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status }),
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        data?: { task?: WeddingTask };
      } | null;
      if (!response.ok || !result?.success || !result.data?.task)
        throw new Error(result?.message ?? "Could not update task.");
      setTasks((current) =>
        current.map((entry) =>
          entry.id === task.id ? result.data!.task! : entry,
        ),
      );
      setNoticeType("success");
      setNotice(
        status === "completed"
          ? "Task marked as completed."
          : "Task status updated.",
      );
    } catch (error) {
      setNoticeType("error");
      setNotice(
        error instanceof Error ? error.message : "Could not update task.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteTask(id: string) {
    setBusy(true);
    try {
      const response = await fetch(`/api/v1/tasks/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;
      if (!response.ok || !result?.success)
        throw new Error(result?.message ?? "Could not delete task.");
      setTasks((current) => current.filter((task) => task.id !== id));
      setDeleteId(null);
      setNoticeType("success");
      setNotice("Task deleted.");
    } catch (error) {
      setNoticeType("error");
      setNotice(
        error instanceof Error ? error.message : "Could not delete task.",
      );
    } finally {
      setBusy(false);
    }
  }

  const completedCount = tasks.filter(
    (task) => task.status === "completed",
  ).length;
  const pendingCount = tasks.filter(
    (task) => task.status === "todo" || task.status === "in_progress",
  ).length;
  const overdueCount = tasks.filter((task) =>
    isTaskOverdue(task, today),
  ).length;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  return (
    <section className="wedding-task-workspace" aria-label="Wedding checklist">
      {notice ? (
        <p
          className={`wedding-task-notice ${noticeType}`}
          role={noticeType === "error" ? "alert" : "status"}
        >
          {notice}
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            <X size={15} />
          </button>
        </p>
      ) : null}
      <section className="wedding-task-summary" aria-label="Task summary">
        <div className="wedding-task-stats">
          <article>
            <span className="wedding-task-stat-icon">
              <CircleCheck size={19} />
            </span>
            <div>
              <small>Total Tasks</small>
              <strong>{tasks.length}</strong>
              <p>Across all categories</p>
            </div>
          </article>
          <article>
            <span className="wedding-task-stat-icon completed">
              <Check size={19} />
            </span>
            <div>
              <small>Completed Tasks</small>
              <strong>{completedCount}</strong>
              <p>Milestones checked off</p>
            </div>
          </article>
          <article>
            <span className="wedding-task-stat-icon pending">
              <Clock3 size={19} />
            </span>
            <div>
              <small>Pending Tasks</small>
              <strong>{pendingCount}</strong>
              <p>To do &amp; in progress</p>
            </div>
          </article>
          <article>
            <span className="wedding-task-stat-icon overdue">
              <CalendarDays size={19} />
            </span>
            <div>
              <small>Overdue Tasks</small>
              <strong>{overdueCount}</strong>
              <p>Needs attention soon</p>
            </div>
          </article>
        </div>
        <div className="wedding-task-progress">
          <div>
            <span>Wedding Planning Progress</span>
            <strong>{progress}%</strong>
          </div>
          <p>
            {completedCount} of {tasks.length} tasks completed — {progress}%
          </p>
          <div
            className="wedding-task-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <section className="wedding-task-list-section" aria-label="Tasks">
        <header className="wedding-task-list-heading">
          <div>
            <span className="wedding-events-eyebrow">Wedding checklist</span>
            <h2>All Tasks</h2>
            <p>Keep every important detail moving forward.</p>
          </div>
          <button
            type="button"
            className="wedding-events-add"
            onClick={openCreate}
          >
            <Plus size={17} aria-hidden="true" /> Add Task
          </button>
        </header>
        <div className="wedding-task-filters">
          <div className="wedding-task-filter-selects">
            <label>
              <span>Priority</span>
              <ChevronDown size={14} aria-hidden="true" />
              <select
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value as PriorityFilter)
                }
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </label>
            <label>
              <span>Category</span>
              <ChevronDown size={14} aria-hidden="true" />
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value as TaskCategory | "all")
                }
              >
                <option value="all">All Categories</option>
                {categories.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Sort</span>
              <ChevronDown size={14} aria-hidden="true" />
              <select
                aria-label="Sort tasks"
                value={sort}
                onChange={(event) => setSort(event.target.value as typeof sort)}
              >
                <option value="soonest">Due Date: Soonest</option>
                <option value="latest">Due Date: Latest</option>
                <option value="priority_high">Priority: High to Low</option>
                <option value="priority_low">Priority: Low to High</option>
              </select>
            </label>
          </div>
          <label className="wedding-task-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search tasks"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search tasks"
            />
          </label>
        </div>
        <div
          className="wedding-task-tabs"
          role="tablist"
          aria-label="Filter tasks by status"
        >
          {(
            ["all", "todo", "in_progress", "completed", "overdue"] as const
          ).map((value) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              className={filter === value ? "active" : ""}
              onClick={() => setFilter(value)}
            >
              {value === "all"
                ? "All Tasks"
                : value === "todo"
                  ? "To Do"
                  : value === "in_progress"
                    ? "In Progress"
                    : value === "completed"
                      ? "Completed"
                      : "Overdue"}
              {value === "all" ? <span>{tasks.length}</span> : null}
            </button>
          ))}
        </div>
        {visibleTasks.length ? (
          <div className="wedding-task-list">
            {visibleTasks.map((task) => {
              const event = events.find((item) => item.id === task.eventId);
              const isOverdue = isTaskOverdue(task, today);
              return (
                <article
                  className={`wedding-task-card ${task.status === "completed" ? "is-completed" : ""}`}
                  key={task.id}
                >
                  <button
                    className={`wedding-task-complete ${task.status === "completed" ? "checked" : ""}`}
                    type="button"
                    aria-label={
                      task.status === "completed"
                        ? `Reopen ${task.title}`
                        : `Mark ${task.title} as completed`
                    }
                    disabled={busy || task.status === "cancelled"}
                    onClick={() =>
                      void updateStatus(
                        task,
                        task.status === "completed" ? "todo" : "completed",
                      )
                    }
                  >
                    {task.status === "completed" ? <Check size={16} /> : null}
                  </button>
                  <div className="wedding-task-card-copy">
                    <div className="wedding-task-card-top">
                      <h3>{task.title}</h3>
                      <span
                        className={`wedding-task-priority ${task.priority}`}
                      >
                        {priorityLabel(task.priority)}
                      </span>
                    </div>
                    {task.description ? (
                      <p className="wedding-task-description">
                        {task.description}
                      </p>
                    ) : null}
                    <div className="wedding-task-card-meta">
                      <span className="wedding-task-category">
                        {categoryNames[task.category]}
                      </span>
                      {event ? (
                        <span>
                          <CalendarDays size={14} aria-hidden="true" />
                          {event.name}
                        </span>
                      ) : null}
                      <span className={isOverdue ? "overdue" : ""}>
                        <CalendarDays size={14} aria-hidden="true" />
                        {isOverdue ? "Overdue · " : "Due "}
                        {formatDate(task.dueDate)}
                      </span>
                      {task.assignedPerson ? (
                        <span>{task.assignedPerson}</span>
                      ) : null}
                    </div>
                  </div>
                  <div className="wedding-task-card-actions">
                    <span className={`wedding-task-status ${task.status}`}>
                      {isOverdue ? "Overdue" : taskStatusLabel(task.status)}
                    </span>
                    <Link href={`/tasks/${task.id}`}>Details</Link>
                    <button
                      type="button"
                      aria-label={`Edit ${task.title}`}
                      onClick={() => openEdit(task)}
                    >
                      <span className="sr-only">Edit</span> Edit
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${task.title}`}
                      onClick={() => setDeleteId(task.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span className="sr-only">Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="wedding-task-empty">
            <span>
              <Check size={21} aria-hidden="true" />
            </span>
            <h3>
              {tasks.length
                ? "No tasks match these filters"
                : "Your wedding checklist starts here!"}
            </h3>
            <p>
              {tasks.length
                ? "Try another category, priority, or status filter."
                : "Create your first task and keep every wedding preparation organized."}
            </p>
            {tasks.length ? (
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setPriorityFilter("all");
                  setCategoryFilter("all");
                  setSearch("");
                }}
              >
                Clear filters
              </button>
            ) : (
              <button type="button" onClick={openCreate}>
                <Plus size={16} aria-hidden="true" /> Create Your First Task
              </button>
            )}
          </div>
        )}
      </section>

      {formOpen ? (
        <div
          className="wedding-event-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !busy) closeForm();
          }}
        >
          <section
            className="wedding-event-dialog wedding-task-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
          >
            <header>
              <div>
                <span className="wedding-events-eyebrow">
                  Wedding checklist
                </span>
                <h2 id="task-form-title">
                  {editing ? "Edit Task" : "Create New Task"}
                </h2>
                <p>
                  Add a task and stay one step closer to your dream wedding.
                </p>
              </div>
              <button
                type="button"
                className="wedding-event-close"
                aria-label="Close task form"
                onClick={closeForm}
                disabled={busy}
              >
                <X size={19} />
              </button>
            </header>
            {notice && noticeType === "error" ? (
              <p className="wedding-events-notice" role="alert">
                {notice}
              </p>
            ) : null}
            <form onSubmit={form.handleSubmit(saveTask)} noValidate>
              <div className="wedding-event-form-grid">
                <label className="wedding-event-field wide">
                  Task Title <span>*</span>
                  <input
                    autoFocus
                    placeholder="e.g. Book wedding photographer"
                    {...form.register("title")}
                    aria-invalid={Boolean(form.formState.errors.title)}
                  />
                  {form.formState.errors.title ? (
                    <small>{form.formState.errors.title.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field wide">
                  Description <span className="optional">Optional</span>
                  <textarea
                    rows={3}
                    placeholder="Add helpful details or notes"
                    {...form.register("description")}
                  />
                </label>
                <label className="wedding-event-field">
                  Category
                  <select {...form.register("category")}>
                    {categories.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="wedding-event-field">
                  Due Date <span>*</span>
                  <input
                    type="date"
                    {...form.register("dueDate")}
                    aria-invalid={Boolean(form.formState.errors.dueDate)}
                  />
                  {form.formState.errors.dueDate ? (
                    <small>{form.formState.errors.dueDate.message}</small>
                  ) : null}
                </label>
                <label className="wedding-event-field">
                  Priority
                  <select {...form.register("priority")}>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </label>
                <label className="wedding-event-field">
                  Status
                  <select {...form.register("status")}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>
                <label className="wedding-event-field">
                  Assign To <span className="optional">Optional</span>
                  <input
                    placeholder="Person responsible"
                    {...form.register("assignedPerson")}
                  />
                </label>
                <label className="wedding-event-field">
                  Wedding Event <span className="optional">Optional</span>
                  <select {...form.register("eventId")}>
                    <option value="">No specific event</option>
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name} · {formatDate(event.eventDate)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <footer>
                <button
                  type="button"
                  className="wedding-event-cancel"
                  onClick={closeForm}
                  disabled={busy}
                >
                  Cancel
                </button>
                <button
                  className="wedding-events-add"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? "Saving…" : editing ? "Save Changes" : "Create Task"}
                </button>
              </footer>
            </form>
          </section>
        </div>
      ) : null}

      {deleteId ? (
        <div className="wedding-event-dialog-backdrop" role="presentation">
          <section
            className="wedding-event-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-task-title"
          >
            <span className="wedding-event-delete-icon">
              <Trash2 size={20} />
            </span>
            <h2 id="delete-task-title">Delete Task</h2>
            <p>Are you sure you want to delete this task?</p>
            <footer>
              <button
                type="button"
                className="wedding-event-cancel"
                onClick={() => setDeleteId(null)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="wedding-event-delete-confirm"
                onClick={() => void deleteTask(deleteId)}
                disabled={busy}
              >
                {busy ? "Deleting…" : "Delete"}
              </button>
            </footer>
          </section>
        </div>
      ) : null}
    </section>
  );
}
