import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/event.model";
import { Guest } from "@/models/guest.model";
import { GuestEvent } from "@/models/guest-event.model";
import { GuestInvitation } from "@/models/guest-invitation.model";
import { Wedding } from "@/models/wedding.model";
import type {
  CreateGuestInvitationsInput,
  GuestInvitationResponseInput,
} from "./guest-invitation.schemas";

const invitationLifetimeMs = 30 * 24 * 60 * 60 * 1000;

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createGuestInvitations(
  weddingId: string,
  input: CreateGuestInvitationsInput,
  appOrigin: string,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId))
    throw new AppError(
      "Wedding workspace not found.",
      "WEDDING_NOT_FOUND",
      404,
    );
  const weddingObjectId = new Types.ObjectId(weddingId);
  const guestIds = [...new Set(input.guestIds)];
  const eventIds = [...new Set(input.eventIds)];
  const [wedding, guests, events] = await Promise.all([
    Wedding.findOne({ _id: weddingObjectId, status: "active" }).lean(),
    Guest.find({
      _id: { $in: guestIds.map((id) => new Types.ObjectId(id)) },
      weddingId: weddingObjectId,
    }).lean(),
    Event.find({
      _id: { $in: eventIds.map((id) => new Types.ObjectId(id)) },
      weddingId: weddingObjectId,
    }).lean(),
  ]);
  if (
    !wedding ||
    guests.length !== guestIds.length ||
    events.length !== eventIds.length
  )
    throw new AppError(
      "Select guests and events from this wedding workspace.",
      "GUEST_OR_EVENT_NOT_FOUND",
      404,
    );
  for (const guest of guests) {
    const contactAvailable =
      input.channel === "email" ? guest.email : guest.phone;
    if (!contactAvailable) {
      throw new AppError(
        `${guest.name} needs a ${input.channel === "email" ? "email address" : "phone number"} before an invitation can be prepared.`,
        "GUEST_CONTACT_REQUIRED",
        400,
      );
    }
  }

  const session = await Guest.startSession();
  const invitations: Array<{
    guestId: string;
    guestName: string;
    email: string;
    phone: string;
    token: string;
  }> = [];
  try {
    await session.withTransaction(async () => {
      for (const guest of guests) {
        await GuestInvitation.updateMany(
          {
            weddingId: weddingObjectId,
            guestId: guest._id,
            revokedAt: null,
            expiresAt: { $gt: new Date() },
          },
          { $set: { revokedAt: new Date() } },
        ).session(session);
        const assignments = await GuestEvent.find({
          weddingId: weddingObjectId,
          guestId: guest._id,
          eventId: { $in: eventIds.map((id) => new Types.ObjectId(id)) },
        }).session(session);
        const assigned = new Set(
          assignments.map((assignment) => assignment.eventId.toString()),
        );
        const missing = eventIds.filter((id) => !assigned.has(id));
        if (missing.length) {
          await GuestEvent.insertMany(
            missing.map((id) => ({
              weddingId: weddingObjectId,
              guestId: guest._id,
              eventId: new Types.ObjectId(id),
              rsvpStatus: "pending",
              plusOnesAllowed: Math.max(0, guest.guestCount - 1),
              plusOnesAttending: 0,
            })),
            { session },
          );
        }
        const token = randomBytes(32).toString("base64url");
        await GuestInvitation.create(
          [
            {
              weddingId: weddingObjectId,
              guestId: guest._id,
              eventIds: eventIds.map((id) => new Types.ObjectId(id)),
              tokenHash: tokenHash(token),
              expiresAt: new Date(Date.now() + invitationLifetimeMs),
              channel: input.channel,
            },
          ],
          { session },
        );
        invitations.push({
          guestId: guest._id.toString(),
          guestName: guest.name,
          email: guest.email ?? "",
          phone: guest.phone ?? "",
          token,
        });
      }
    });
  } finally {
    await session.endSession();
  }

  const title =
    wedding.weddingTitle?.trim() ||
    `The Wedding of ${wedding.brideName} & ${wedding.groomName}`;
  const eventNames = events.map((event) => event.name).join(", ");
  return invitations.map((invitation) => {
    const url = `${appOrigin.replace(/\/$/, "")}/rsvp/${invitation.token}`;
    const message =
      input.message ||
      `You are warmly invited to ${title}. Join us for ${eventNames}. Please RSVP here: ${url}`;
    const channelUrl =
      input.channel === "whatsapp"
        ? `https://wa.me/${invitation.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`
        : `mailto:${invitation.email.trim()}?subject=${encodeURIComponent(`Wedding invitation: ${title}`)}&body=${encodeURIComponent(message)}`;
    return {
      guestId: invitation.guestId,
      guestName: invitation.guestName,
      deliveryUrl: channelUrl,
      rsvpUrl: url,
      channel: input.channel,
    };
  });
}

export async function getGuestInvitationPreview(token: string) {
  await connectToDatabase();
  const invitation = await GuestInvitation.findOne({
    tokenHash: tokenHash(token),
  }).lean();
  if (!invitation) return null;
  const [guest, wedding, events] = await Promise.all([
    Guest.findOne({
      _id: invitation.guestId,
      weddingId: invitation.weddingId,
    }).lean(),
    Wedding.findOne({ _id: invitation.weddingId, status: "active" }).lean(),
    Event.find({
      _id: { $in: invitation.eventIds },
      weddingId: invitation.weddingId,
    })
      .sort({ eventDate: 1, startTime: 1 })
      .lean(),
  ]);
  if (!guest || !wedding) return null;
  const status: "revoked" | "expired" | "responded" | "pending" =
    invitation.revokedAt
      ? "revoked"
      : invitation.expiresAt.getTime() <= Date.now()
        ? "expired"
        : invitation.respondedAt
          ? "responded"
          : "pending";
  const assignments = await GuestEvent.find({
    weddingId: invitation.weddingId,
    guestId: guest._id,
    eventId: { $in: invitation.eventIds },
  }).lean();
  return {
    status,
    guestName: guest.name,
    weddingTitle:
      wedding.weddingTitle?.trim() ||
      `The Wedding of ${wedding.brideName} & ${wedding.groomName}`,
    weddingDate: wedding.weddingDate,
    weddingLocation: [wedding.location?.city, wedding.location?.state]
      .filter(Boolean)
      .join(", "),
    events: events.map((event) => {
      const assignment = assignments.find(
        (item) => item.eventId.toString() === event._id.toString(),
      );
      return {
        id: event._id.toString(),
        name: event.name,
        date: event.eventDate,
        startTime: event.startTime ?? "",
        venue: [event.venue?.name, event.venue?.city]
          .filter(Boolean)
          .join(", "),
        rsvpStatus: assignment?.rsvpStatus ?? "pending",
        plusOnesAllowed: assignment?.plusOnesAllowed ?? 0,
        plusOnesAttending: assignment?.plusOnesAttending ?? 0,
      };
    }),
    invitationId: invitation._id.toString(),
  };
}

export async function respondToGuestInvitation(
  token: string,
  input: GuestInvitationResponseInput,
) {
  await connectToDatabase();
  const session = await GuestInvitation.startSession();
  let completed = false;
  try {
    await session.withTransaction(async () => {
      const invitation = await GuestInvitation.findOne({
        tokenHash: tokenHash(token),
      }).session(session);
      if (!invitation)
        throw new AppError(
          "Invitation link not found.",
          "INVITATION_NOT_FOUND",
          404,
        );
      if (invitation.revokedAt || invitation.expiresAt.getTime() <= Date.now())
        throw new AppError(
          "This invitation is no longer active.",
          "INVITATION_NOT_ACTIVE",
          410,
        );
      const requestedIds = input.responses.map((response) => response.eventId);
      if (new Set(requestedIds).size !== requestedIds.length)
        throw new AppError(
          "Choose each event only once.",
          "DUPLICATE_EVENT_RESPONSE",
          400,
        );
      const allowedIds = new Set<string>(
        invitation.eventIds.map((id: Types.ObjectId) =>
          id.toString().toLowerCase(),
        ),
      );
      if (requestedIds.some((id) => !allowedIds.has(id.toLowerCase())))
        throw new AppError(
          "This invitation does not include that event.",
          "EVENT_NOT_INVITED",
          403,
        );
      for (const response of input.responses) {
        const assignment = await GuestEvent.findOne({
          weddingId: invitation.weddingId,
          guestId: invitation.guestId,
          eventId: new Types.ObjectId(response.eventId),
        }).session(session);
        if (!assignment)
          throw new AppError(
            "Invited event not found.",
            "EVENT_NOT_FOUND",
            404,
          );
        if (response.plusOnesAttending > assignment.plusOnesAllowed)
          throw new AppError(
            "Attending guests cannot exceed the allowed guest count.",
            "PLUS_ONES_EXCEEDED",
            400,
          );
        assignment.rsvpStatus = response.rsvpStatus;
        assignment.plusOnesAttending = response.plusOnesAttending;
        assignment.respondedAt = new Date();
        await assignment.save({ session });
      }
      invitation.respondedAt = new Date();
      await invitation.save({ session });
      completed = true;
    });
    return completed;
  } finally {
    await session.endSession();
  }
}
