import { z } from "zod";

export const createGuestInvitationsSchema = z.object({
  guestIds: z
    .array(z.string().regex(/^[a-f\d]{24}$/i))
    .min(1)
    .max(100),
  eventIds: z
    .array(z.string().regex(/^[a-f\d]{24}$/i))
    .min(1)
    .max(100),
  channel: z.enum(["email", "whatsapp"]),
  message: z.string().trim().max(2000).optional().default(""),
});

export const guestInvitationTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{43}$/, "Invitation link is invalid.");

export const guestInvitationResponseSchema = z.object({
  responses: z
    .array(
      z.object({
        eventId: z.string().regex(/^[a-f\d]{24}$/i),
        rsvpStatus: z.enum(["attending", "not_attending", "maybe"]),
        plusOnesAttending: z.number().int().min(0).max(100).default(0),
      }),
    )
    .min(1)
    .max(100),
});

export type CreateGuestInvitationsInput = z.infer<
  typeof createGuestInvitationsSchema
>;
export type GuestInvitationResponseInput = z.infer<
  typeof guestInvitationResponseSchema
>;
