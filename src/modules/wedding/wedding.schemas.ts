import { z } from "zod";

const weddingDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid wedding date.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Select a valid wedding date.");

export const createWeddingSchema = z.object({
  brideName: z.string().trim().min(2).max(100),
  groomName: z.string().trim().min(2).max(100),
  weddingDate: weddingDateSchema,
  weddingLocation: z.string().trim().min(2).max(200),
  weddingTitle: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().max(1000).optional().default(""),
  timezone: z.enum([
    "Asia/Kolkata",
    "Asia/Dubai",
    "Europe/London",
    "America/New_York",
    "America/Los_Angeles",
  ]),
});

export type CreateWeddingInput = z.infer<typeof createWeddingSchema>;

export const updateWeddingSchema = createWeddingSchema;
export type UpdateWeddingInput = z.infer<typeof updateWeddingSchema>;

export const switchWorkspaceSchema = z.object({
  weddingId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Select a valid wedding workspace."),
});
