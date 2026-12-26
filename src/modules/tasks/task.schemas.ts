import { z } from "zod";

export const taskCategories = [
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
] as const;
export const taskPriorities = ["low", "medium", "high", "urgent"] as const;
export const taskStatuses = [
  "todo",
  "in_progress",
  "completed",
  "cancelled",
] as const;
export type TaskCategory = (typeof taskCategories)[number];
export type TaskPriority = (typeof taskPriorities)[number];
export type TaskStatus = (typeof taskStatuses)[number];

const taskFields = {
  title: z.string().trim().min(1).max(160),
  category: z.enum(taskCategories),
  description: z.string().trim().max(2000).nullable().optional(),
  eventId: z
    .string()
    .regex(/^[a-f\d]{24}$/i)
    .nullable()
    .optional(),
  assignedPerson: z.string().trim().max(120).nullable().optional(),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  priority: z.enum(taskPriorities),
  status: z.enum(taskStatuses),
};

function isCalendarDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function refineTaskDate(
  value: { dueDate?: string | null },
  context: z.RefinementCtx,
) {
  if (value.dueDate && !isCalendarDate(value.dueDate)) {
    context.addIssue({
      code: "custom",
      path: ["dueDate"],
      message: "Choose a real calendar date.",
    });
  }
}

export const createTaskSchema = z
  .object(taskFields)
  .superRefine(refineTaskDate);
export const updateTaskSchema = z
  .object({
    ...taskFields,
    title: taskFields.title.optional(),
    category: taskFields.category.optional(),
    priority: taskFields.priority.optional(),
    status: taskFields.status.optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one task change.",
  )
  .superRefine(refineTaskDate);

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
