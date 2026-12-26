import "server-only";

import { Types } from "mongoose";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/event.model";
import { Guest } from "@/models/guest.model";
import { GuestEvent } from "@/models/guest-event.model";
import { Household } from "@/models/household.model";
import type { CreateGuestInput, UpdateGuestInput } from "./guest.schemas";

export type GuestEventSummary = {
  assignmentId: string;
  eventId: string;
  eventName: string;
  rsvpStatus: "pending" | "attending" | "not_attending" | "maybe";
  plusOnesAllowed: number;
  plusOnesAttending: number;
};

export type GuestSummary = {
  id: string;
  name: string;
  phone: string;
  email: string;
  relationship: string;
  category: "family" | "friends" | "relatives" | "vip" | "other";
  side: string;
  guestCount: number;
  foodPreference: string;
  notes: string;
  householdId: string | null;
  householdName: string;
  events: GuestEventSummary[];
  createdAt: string;
  updatedAt: string;
};

async function assertGuestRelations(
  weddingId: string,
  householdId?: string | null,
  eventIds?: string[],
) {
  const weddingObjectId = new Types.ObjectId(weddingId);
  if (householdId) {
    const household = await Household.exists({
      _id: new Types.ObjectId(householdId),
      weddingId: weddingObjectId,
    });
    if (!household)
      throw new AppError(
        "Select a household from this wedding.",
        "HOUSEHOLD_NOT_FOUND",
        404,
      );
  }
  if (eventIds?.length) {
    const uniqueIds = [...new Set(eventIds)];
    const count = await Event.countDocuments({
      _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) },
      weddingId: weddingObjectId,
    });
    if (count !== uniqueIds.length)
      throw new AppError(
        "Select events from this wedding workspace.",
        "EVENT_NOT_FOUND",
        404,
      );
  }
}

async function mapGuests(weddingId: string) {
  const weddingObjectId = new Types.ObjectId(weddingId);
  const [guests, households, assignments, events] = await Promise.all([
    Guest.find({ weddingId: weddingObjectId }).sort({ name: 1 }).lean(),
    Household.find({ weddingId: weddingObjectId }).lean(),
    GuestEvent.find({ weddingId: weddingObjectId }).lean(),
    Event.find({ weddingId: weddingObjectId }).select("name").lean(),
  ]);
  const householdNames = new Map(
    households.map((household) => [
      household._id.toString(),
      household.householdName,
    ]),
  );
  const eventNames = new Map(
    events.map((event) => [event._id.toString(), event.name]),
  );
  const assignmentsByGuest = new Map<string, typeof assignments>();
  for (const assignment of assignments) {
    const id = assignment.guestId.toString();
    assignmentsByGuest.set(id, [
      ...(assignmentsByGuest.get(id) ?? []),
      assignment,
    ]);
  }
  return guests.map((guest): GuestSummary => ({
    id: guest._id.toString(),
    name: guest.name,
    phone: guest.phone ?? "",
    email: guest.email ?? "",
    relationship: guest.relationship ?? "",
    category: guest.category,
    side: guest.side,
    guestCount: guest.guestCount,
    foodPreference: guest.foodPreference,
    notes: guest.notes ?? "",
    householdId: guest.householdId?.toString() ?? null,
    householdName: guest.householdId
      ? (householdNames.get(guest.householdId.toString()) ?? "")
      : "",
    events: (assignmentsByGuest.get(guest._id.toString()) ?? []).map(
      (assignment) => ({
        assignmentId: assignment._id.toString(),
        eventId: assignment.eventId.toString(),
        eventName:
          eventNames.get(assignment.eventId.toString()) ?? "Wedding event",
        rsvpStatus: assignment.rsvpStatus,
        plusOnesAllowed: assignment.plusOnesAllowed,
        plusOnesAttending: assignment.plusOnesAttending,
      }),
    ),
    createdAt: guest.createdAt.toISOString(),
    updatedAt: guest.updatedAt.toISOString(),
  }));
}

export async function listGuestsForWedding(weddingId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId)) return [];
  return mapGuests(weddingId);
}

export async function getGuestForWedding(weddingId: string, guestId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(guestId))
    return null;
  return (
    (await mapGuests(weddingId)).find((guest) => guest.id === guestId) ?? null
  );
}

export async function createGuest(weddingId: string, input: CreateGuestInput) {
  await connectToDatabase();
  await assertGuestRelations(weddingId, input.householdId, input.eventIds);
  const weddingObjectId = new Types.ObjectId(weddingId);
  const session = await Guest.startSession();
  let guestId: string | null = null;
  try {
    await session.withTransaction(async () => {
      const [guest] = await Guest.create(
        [
          {
            weddingId: weddingObjectId,
            name: input.name,
            category: input.category,
            side: input.side,
            guestCount: input.guestCount,
            foodPreference: input.foodPreference,
            ...(input.phone ? { phone: input.phone } : {}),
            ...(input.email ? { email: input.email.toLowerCase() } : {}),
            ...(input.relationship ? { relationship: input.relationship } : {}),
            ...(input.notes ? { notes: input.notes } : {}),
            ...(input.householdId
              ? { householdId: new Types.ObjectId(input.householdId) }
              : {}),
          },
        ],
        { session },
      );
      if (input.eventIds?.length) {
        await GuestEvent.insertMany(
          [...new Set(input.eventIds)].map((eventId) => ({
            weddingId: weddingObjectId,
            guestId: guest._id,
            eventId: new Types.ObjectId(eventId),
            rsvpStatus: "pending",
            plusOnesAllowed: Math.max(0, input.guestCount - 1),
            plusOnesAttending: 0,
          })),
          { session },
        );
      }
      guestId = guest._id.toString();
    });
  } finally {
    await session.endSession();
  }
  if (!guestId)
    throw new AppError("Guest could not be saved.", "GUEST_CREATE_FAILED", 500);
  return getGuestForWedding(weddingId, guestId);
}

export async function updateGuestForWedding(
  weddingId: string,
  guestId: string,
  input: UpdateGuestInput,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(guestId))
    return null;
  await assertGuestRelations(weddingId, input.householdId, input.eventIds);
  const weddingObjectId = new Types.ObjectId(weddingId);
  const guestObjectId = new Types.ObjectId(guestId);
  const session = await Guest.startSession();
  let found = false;
  try {
    await session.withTransaction(async () => {
      const guest = await Guest.findOne({
        _id: guestObjectId,
        weddingId: weddingObjectId,
      }).session(session);
      if (!guest) return;
      found = true;
      for (const field of [
        "name",
        "phone",
        "email",
        "relationship",
        "category",
        "side",
        "guestCount",
        "foodPreference",
        "notes",
      ] as const) {
        const value = input[field];
        if (value !== undefined) {
          if (field === "email")
            guest.email =
              typeof value === "string" && value
                ? value.toLowerCase()
                : undefined;
          else guest.set(field, value || undefined);
        }
      }
      if (input.householdId !== undefined)
        guest.householdId = input.householdId
          ? new Types.ObjectId(input.householdId)
          : null;
      await guest.save({ session });

      if (input.eventIds !== undefined) {
        const desiredEventIds = [...new Set(input.eventIds)].map(
          (id) => new Types.ObjectId(id),
        );
        const existing = await GuestEvent.find({
          weddingId: weddingObjectId,
          guestId: guestObjectId,
        }).session(session);
        const desired = new Set(desiredEventIds.map((id) => id.toString()));
        for (const assignment of existing) {
          if (!desired.has(assignment.eventId.toString()))
            await GuestEvent.deleteOne({ _id: assignment._id }).session(
              session,
            );
        }
        const existingIds = new Set(
          existing.map((assignment) => assignment.eventId.toString()),
        );
        const newAssignments = desiredEventIds
          .filter((id) => !existingIds.has(id.toString()))
          .map((eventId) => ({
            weddingId: weddingObjectId,
            guestId: guestObjectId,
            eventId,
            rsvpStatus: "pending",
            plusOnesAllowed: Math.max(0, guest.guestCount - 1),
            plusOnesAttending: 0,
          }));
        if (newAssignments.length)
          await GuestEvent.insertMany(newAssignments, { session });
      }
    });
  } finally {
    await session.endSession();
  }
  return found ? getGuestForWedding(weddingId, guestId) : null;
}

export async function deleteGuestForWedding(
  weddingId: string,
  guestId: string,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(guestId))
    return false;
  const weddingObjectId = new Types.ObjectId(weddingId);
  const guestObjectId = new Types.ObjectId(guestId);
  const session = await Guest.startSession();
  let deleted = false;
  try {
    await session.withTransaction(async () => {
      const result = await Guest.deleteOne({
        _id: guestObjectId,
        weddingId: weddingObjectId,
      }).session(session);
      deleted = result.deletedCount === 1;
      if (deleted) {
        await Promise.all([
          GuestEvent.deleteMany({
            weddingId: weddingObjectId,
            guestId: guestObjectId,
          }).session(session),
          (
            await import("@/models/guest-invitation.model")
          ).GuestInvitation.deleteMany({
            weddingId: weddingObjectId,
            guestId: guestObjectId,
          }).session(session),
        ]);
      }
    });
    return deleted;
  } finally {
    await session.endSession();
  }
}

export async function updateGuestEventForWedding(
  weddingId: string,
  assignmentId: string,
  input: {
    rsvpStatus: "pending" | "attending" | "not_attending" | "maybe";
    plusOnesAttending?: number;
  },
) {
  await connectToDatabase();
  if (
    !Types.ObjectId.isValid(weddingId) ||
    !Types.ObjectId.isValid(assignmentId)
  )
    return null;
  const assignment = await GuestEvent.findOne({
    _id: new Types.ObjectId(assignmentId),
    weddingId: new Types.ObjectId(weddingId),
  });
  if (!assignment) return null;
  const plusOnesAttending =
    input.plusOnesAttending ?? assignment.plusOnesAttending;
  if (plusOnesAttending > assignment.plusOnesAllowed)
    throw new AppError(
      "Attending guests cannot exceed the allowed guest count.",
      "PLUS_ONES_EXCEEDED",
      400,
    );
  assignment.rsvpStatus = input.rsvpStatus;
  assignment.plusOnesAttending = plusOnesAttending;
  assignment.respondedAt = input.rsvpStatus === "pending" ? null : new Date();
  await assignment.save();
  return {
    id: assignment._id.toString(),
    rsvpStatus: assignment.rsvpStatus,
    plusOnesAllowed: assignment.plusOnesAllowed,
    plusOnesAttending: assignment.plusOnesAttending,
    respondedAt: assignment.respondedAt?.toISOString() ?? null,
  };
}
