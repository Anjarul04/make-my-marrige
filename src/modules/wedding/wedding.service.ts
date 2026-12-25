import "server-only";

import { Types } from "mongoose";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/user.model";
import { Wedding } from "@/models/wedding.model";
import type { CreateWeddingInput, UpdateWeddingInput } from "./wedding.schemas";

export type WeddingSummary = {
  id: string;
  ownerId: string;
  brideName: string;
  groomName: string;
  weddingTitle?: string;
  description?: string;
  weddingDate: string;
  timezone: string;
  totalBudgetMinor: number;
  location: {
    city?: string;
    state?: string;
    country?: string;
  };
};

function toWeddingSummary(wedding: {
  _id: Types.ObjectId;
  ownerId: Types.ObjectId;
  brideName: string;
  groomName: string;
  weddingTitle?: string;
  description?: string;
  weddingDate: string;
  timezone: string;
  totalBudgetMinor: number;
  location?: { city?: string; state?: string; country?: string };
}): WeddingSummary {
  return {
    id: wedding._id.toString(),
    ownerId: wedding.ownerId.toString(),
    brideName: wedding.brideName,
    groomName: wedding.groomName,
    weddingTitle: wedding.weddingTitle,
    description: wedding.description,
    weddingDate: wedding.weddingDate,
    timezone: wedding.timezone,
    totalBudgetMinor: wedding.totalBudgetMinor,
    location: wedding.location ?? {},
  };
}

export async function createWedding(
  ownerId: string,
  input: CreateWeddingInput,
): Promise<WeddingSummary> {
  await connectToDatabase();
  const ownerObjectId = new Types.ObjectId(ownerId);
  const mongoSession = await Wedding.startSession();
  let createdWedding: WeddingSummary | null = null;

  try {
    await mongoSession.withTransaction(async () => {
      const owner = await User.findById(ownerObjectId).session(mongoSession);
      if (!owner || owner.status !== "active") {
        throw new AppError(
          "Your account is unavailable.",
          "ACCOUNT_UNAVAILABLE",
          403,
        );
      }
      const ownedWedding = await Wedding.exists({
        ownerId: ownerObjectId,
      }).session(mongoSession);
      if (ownedWedding) {
        throw new AppError(
          "Your account already has a wedding workspace.",
          "WEDDING_ALREADY_EXISTS",
          409,
        );
      }

      const [wedding] = await Wedding.create(
        [
          {
            ownerId: ownerObjectId,
            brideName: input.brideName,
            groomName: input.groomName,
            ...(input.weddingTitle ? { weddingTitle: input.weddingTitle } : {}),
            ...(input.description ? { description: input.description } : {}),
            weddingDate: input.weddingDate,
            timezone: input.timezone,
            location: (() => {
              const [city, ...stateParts] = input.weddingLocation
                .split(",")
                .map((part) => part.trim())
                .filter(Boolean);
              return {
                city,
                ...(stateParts.length > 0
                  ? { state: stateParts.join(", ") }
                  : {}),
                country: "India",
              };
            })(),
            totalBudgetMinor: 0,
            currency: "INR",
            status: "active",
          },
        ],
        { session: mongoSession },
      );

      owner.activeWeddingId = wedding._id;
      await owner.save({ session: mongoSession });
      createdWedding = toWeddingSummary(wedding);
    });
  } catch (error) {
    if (
      error instanceof AppError ||
      (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000)
    ) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        "Your account already has a wedding workspace.",
        "WEDDING_ALREADY_EXISTS",
        409,
      );
    }
    throw error;
  } finally {
    await mongoSession.endSession();
  }

  if (!createdWedding) {
    throw new AppError(
      "Wedding setup could not be saved.",
      "WEDDING_CREATE_FAILED",
      500,
    );
  }
  return createdWedding;
}

export async function getWeddingForOwner(
  ownerId: string,
  weddingId: string,
): Promise<WeddingSummary | null> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(ownerId) || !Types.ObjectId.isValid(weddingId)) {
    return null;
  }
  const wedding = await Wedding.findOne({
    _id: new Types.ObjectId(weddingId),
    ownerId: new Types.ObjectId(ownerId),
    status: "active",
  }).lean();
  return wedding ? toWeddingSummary(wedding) : null;
}

export async function getWeddingForUser(
  userId: string,
  weddingId: string,
): Promise<WeddingSummary | null> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(weddingId)) {
    return null;
  }
  const userObjectId = new Types.ObjectId(userId);
  const wedding = await Wedding.findOne({
    _id: new Types.ObjectId(weddingId),
    status: "active",
    $or: [{ ownerId: userObjectId }, { managerIds: userObjectId }],
  }).lean();
  return wedding ? toWeddingSummary(wedding) : null;
}

export async function getWeddingWorkspacesForUser(userId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId)) return [];
  const userObjectId = new Types.ObjectId(userId);
  const weddings = await Wedding.find({
    status: "active",
    $or: [{ ownerId: userObjectId }, { managerIds: userObjectId }],
  })
    .sort({ updatedAt: -1 })
    .lean();
  return weddings.map((wedding) => ({
    ...toWeddingSummary(wedding),
    role: wedding.ownerId.equals(userObjectId)
      ? ("owner" as const)
      : ("manager" as const),
  }));
}

export async function switchActiveWeddingForUser(
  userId: string,
  weddingId: string,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(userId) || !Types.ObjectId.isValid(weddingId)) {
    return false;
  }
  const userObjectId = new Types.ObjectId(userId);
  const weddingObjectId = new Types.ObjectId(weddingId);
  const membership = await Wedding.exists({
    _id: weddingObjectId,
    status: "active",
    $or: [{ ownerId: userObjectId }, { managerIds: userObjectId }],
  });
  if (!membership) return false;
  await User.updateOne(
    { _id: userObjectId, status: "active" },
    { $set: { activeWeddingId: weddingObjectId } },
  );
  return true;
}

export async function updateWeddingForOwner(
  ownerId: string,
  weddingId: string,
  input: UpdateWeddingInput,
): Promise<WeddingSummary | null> {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(ownerId) || !Types.ObjectId.isValid(weddingId)) {
    return null;
  }

  const wedding = await Wedding.findOne({
    _id: new Types.ObjectId(weddingId),
    ownerId: new Types.ObjectId(ownerId),
    status: "active",
  });
  if (!wedding) return null;

  const [city, ...stateParts] = input.weddingLocation
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  wedding.brideName = input.brideName;
  wedding.groomName = input.groomName;
  wedding.weddingTitle = input.weddingTitle || undefined;
  wedding.description = input.description || undefined;
  wedding.weddingDate = input.weddingDate;
  wedding.timezone = input.timezone;
  wedding.location = {
    city,
    ...(stateParts.length > 0 ? { state: stateParts.join(", ") } : {}),
    country: "India",
  };

  await wedding.save();
  return toWeddingSummary(wedding);
}
