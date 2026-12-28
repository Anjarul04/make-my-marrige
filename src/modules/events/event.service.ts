import "server-only";

import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/event.model";
import { Task } from "@/models/task.model";
import { Vendor } from "@/models/vendor.model";
import type {
  CreateEventInput,
  EventStatus,
  EventType,
  UpdateEventInput,
} from "./event.schemas";

function toEventSummary(event: {
  _id: Types.ObjectId;
  name: string;
  eventType: EventType;
  description?: string;
  eventDate: string;
  startTime?: string;
  endTime?: string;
  timezone: string;
  venue?: {
    name?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
  };
  estimatedBudgetMinor?: number;
  status: EventStatus;
}) {
  return {
    id: event._id.toString(),
    name: event.name,
    eventType: event.eventType,
    description: event.description,
    eventDate: event.eventDate,
    startTime: event.startTime,
    endTime: event.endTime,
    timezone: event.timezone,
    venue: event.venue,
    estimatedBudgetMinor: event.estimatedBudgetMinor,
    status: event.status,
  };
}

export async function listEventsForWedding(weddingId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId)) return [];
  const events = await Event.find({ weddingId: new Types.ObjectId(weddingId) })
    .sort({ eventDate: 1, startTime: 1, _id: 1 })
    .lean();
  return events.map(toEventSummary);
}

export async function createEvent(weddingId: string, input: CreateEventInput) {
  await connectToDatabase();
  const event = await Event.create({
    weddingId: new Types.ObjectId(weddingId),
    name: input.name,
    eventType: input.eventType,
    eventDate: input.eventDate,
    timezone: input.timezone,
    status: input.status,
    ...(input.description ? { description: input.description } : {}),
    ...(input.startTime ? { startTime: input.startTime } : {}),
    ...(input.endTime ? { endTime: input.endTime } : {}),
    ...(input.venue && Object.values(input.venue).some((value) => value)
      ? { venue: input.venue }
      : {}),
    ...(input.estimatedBudgetMinor !== undefined &&
    input.estimatedBudgetMinor !== null
      ? { estimatedBudgetMinor: input.estimatedBudgetMinor }
      : {}),
  });
  return toEventSummary(event);
}

export async function updateEventForWedding(
  weddingId: string,
  eventId: string,
  input: UpdateEventInput,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(eventId))
    return null;

  const set: Record<string, unknown> = {};
  const unset: Record<string, ""> = {};
  for (const [key, value] of Object.entries(input)) {
    if (value === null) unset[key] = "";
    else if (key === "venue" && value && typeof value === "object") {
      const venue = value as Record<string, string | null | undefined>;
      const cleanVenue = Object.fromEntries(
        Object.entries(venue).filter(
          ([, part]) => typeof part === "string" && part.trim(),
        ),
      );
      if (Object.keys(cleanVenue).length) set.venue = cleanVenue;
      else unset.venue = "";
    } else if (value !== undefined) set[key] = value;
  }
  const update: {
    $set?: Record<string, unknown>;
    $unset?: Record<string, "">;
  } = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;

  const event = await Event.findOneAndUpdate(
    {
      _id: new Types.ObjectId(eventId),
      weddingId: new Types.ObjectId(weddingId),
    },
    update,
    { new: true, runValidators: true },
  ).lean();
  return event ? toEventSummary(event) : null;
}

export async function deleteEventForWedding(
  weddingId: string,
  eventId: string,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(eventId))
    return false;
  const weddingObjectId = new Types.ObjectId(weddingId);
  const eventObjectId = new Types.ObjectId(eventId);
  const session = await Event.startSession();
  let deleted = false;
  try {
    await session.withTransaction(async () => {
      const result = await Event.deleteOne({
        _id: eventObjectId,
        weddingId: weddingObjectId,
      }).session(session);
      deleted = result.deletedCount === 1;
      if (deleted) {
        await Task.updateMany(
          { weddingId: weddingObjectId, eventId: eventObjectId },
          { $set: { eventId: null } },
          { session },
        );
        await Vendor.updateMany(
          { weddingId: weddingObjectId, eventIds: eventObjectId },
          { $pull: { eventIds: eventObjectId } },
          { session },
        );
      }
    });
    return deleted;
  } finally {
    await session.endSession();
  }
}
