import { z } from "zod";

const requiredNameSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(2, `Please enter the ${label}'s full name.`)
    .max(100, "Use 100 characters or fewer.");

const weddingDateSchema = z
  .string()
  .min(1, "Please select your wedding date.")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid wedding date.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }, "Please select a valid wedding date.");

export const weddingSetupSchema = z.object({
  brideName: requiredNameSchema("bride"),
  groomName: requiredNameSchema("groom"),
  weddingDate: weddingDateSchema,
});

export type WeddingSetupValues = z.infer<typeof weddingSetupSchema>;
