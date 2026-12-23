import { z } from "zod";

export const createWeddingInvitationSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .max(254)
    .transform((email) => email.toLowerCase()),
});

export const invitationTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{43}$/, "Invitation link is invalid.");

export type CreateWeddingInvitationInput = z.infer<
  typeof createWeddingInvitationSchema
>;
