import "server-only";

import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Guest } from "@/models/guest.model";
import { Household } from "@/models/household.model";
import type { CreateHouseholdInput } from "@/modules/guests/guest.schemas";

export async function listHouseholdsForWedding(weddingId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId)) return [];
  const weddingObjectId = new Types.ObjectId(weddingId);
  const [households, guestCounts] = await Promise.all([
    Household.find({ weddingId: weddingObjectId })
      .sort({ householdName: 1 })
      .lean(),
    Guest.aggregate([
      { $match: { weddingId: weddingObjectId } },
      { $group: { _id: "$householdId", count: { $sum: 1 } } },
    ]),
  ]);
  const counts = new Map(
    guestCounts.map((entry) => [entry._id?.toString(), entry.count]),
  );
  return households.map((household) => ({
    id: household._id.toString(),
    householdName: household.householdName,
    notes: household.notes ?? "",
    address: household.address ?? {},
    guestCount: counts.get(household._id.toString()) ?? 0,
  }));
}

export async function createHousehold(
  weddingId: string,
  input: CreateHouseholdInput,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId)) return null;
  const household = await Household.create({
    weddingId: new Types.ObjectId(weddingId),
    householdName: input.householdName,
    ...(input.notes ? { notes: input.notes } : {}),
    ...(input.address ? { address: input.address } : {}),
  });
  return {
    id: household._id.toString(),
    householdName: household.householdName,
    notes: household.notes ?? "",
    address: household.address ?? {},
    guestCount: 0,
  };
}

export async function deleteHouseholdForWedding(
  weddingId: string,
  householdId: string,
) {
  await connectToDatabase();
  if (
    !Types.ObjectId.isValid(weddingId) ||
    !Types.ObjectId.isValid(householdId)
  )
    return false;
  const weddingObjectId = new Types.ObjectId(weddingId);
  const householdObjectId = new Types.ObjectId(householdId);
  const session = await Household.startSession();
  let deleted = false;
  try {
    await session.withTransaction(async () => {
      const result = await Household.deleteOne({
        _id: householdObjectId,
        weddingId: weddingObjectId,
      }).session(session);
      deleted = result.deletedCount === 1;
      if (deleted)
        await Guest.updateMany(
          { weddingId: weddingObjectId, householdId: householdObjectId },
          { $set: { householdId: null } },
          { session },
        );
    });
    return deleted;
  } finally {
    await session.endSession();
  }
}
