import { z } from "zod";

export const eventTypes = [
  "engagement",
  "roka",
  "haldi",
  "mehendi",
  "sangeet",
  "wedding",
  "reception",
  "walima",
  "custom",
] as const;

export const eventStatuses = [
  "planned",
  "confirmed",
  "completed",
  "cancelled",
] as const;
export type EventType = (typeof eventTypes)[number];
export type EventStatus = (typeof eventStatuses)[number];

function isIanaTimezone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional();

const eventFields = {
  name: z.string().trim().min(1).max(120),
  eventType: z.enum(eventTypes),
  description: optionalText(1000),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable()
    .optional(),
  endTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable()
    .optional(),
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .refine(isIanaTimezone, "Choose a valid time zone."),
  venue: z
    .object({
      name: optionalText(160),
      address: optionalText(300),
      city: optionalText(100),
      state: optionalText(100),
      country: optionalText(100),
    })
    .nullable()
    .optional(),
  estimatedBudgetMinor: z
    .number()
    .int()
    .nonnegative()
    .max(Number.MAX_SAFE_INTEGER)
    .nullable()
    .optional(),
  status: z.enum(eventStatuses),
};

function validCalendarDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateDateAndTime<
  T extends {
    eventDate: string;
    startTime?: string | null;
    endTime?: string | null;
  },
>(value: T, context: z.RefinementCtx) {
  if (!validCalendarDate(value.eventDate)) {
    context.addIssue({
      code: "custom",
      path: ["eventDate"],
      message: "Enter a real calendar date.",
    });
  }
  if (value.startTime && value.endTime && value.endTime <= value.startTime) {
    context.addIssue({
      code: "custom",
      path: ["endTime"],
      message: "End time must be after start time.",
    });
  }
}

export const createEventSchema = z
  .object(eventFields)
  .superRefine(validateDateAndTime);

export const updateEventSchema = z
  .object({
    ...eventFields,
    name: eventFields.name.optional(),
    eventType: eventFields.eventType.optional(),
    eventDate: eventFields.eventDate.optional(),
    timezone: eventFields.timezone.optional(),
    status: eventFields.status.optional(),
  })
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide at least one event change.",
  )
  .superRefine((value, context) => {
    if (value.eventDate && !validCalendarDate(value.eventDate)) {
      context.addIssue({
        code: "custom",
        path: ["eventDate"],
        message: "Enter a real calendar date.",
      });
    }
    if (value.startTime && value.endTime && value.endTime <= value.startTime) {
      context.addIssue({
        code: "custom",
        path: ["endTime"],
        message: "End time must be after start time.",
      });
    }
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
