import "server-only";

import { Types } from "mongoose";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/event.model";
import { Vendor } from "@/models/vendor.model";
import type {
  CreateVendorInput,
  CreateVendorPaymentInput,
  UpdateVendorInput,
} from "./vendor.schemas";

type VendorLike = {
  _id: Types.ObjectId;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  email?: string;
  bookingStatus: "pending" | "confirmed" | "cancelled";
  allEvents: boolean;
  eventIds: Types.ObjectId[];
  bookingDate?: string;
  serviceDate?: string;
  agreedAmountMinor: number;
  payments: Array<{
    _id?: Types.ObjectId;
    amountMinor: number;
    paidOn: string;
    paymentMethod?: "upi_bank_transfer" | "cheque" | "card" | "cash";
    note?: string;
  }>;
  address?: string;
  notes?: string;
  createdAt: Date;
};

function toVendor(vendor: VendorLike) {
  const amountPaidMinor = vendor.payments.reduce<number>(
    (total: number, payment: { amountMinor: number }) =>
      total + payment.amountMinor,
    0,
  );
  return {
    id: vendor._id.toString(),
    name: vendor.name,
    category: vendor.category,
    contactPerson: vendor.contactPerson,
    phone: vendor.phone,
    email: vendor.email ?? "",
    bookingStatus: vendor.bookingStatus,
    allEvents: vendor.allEvents,
    eventIds: vendor.eventIds.map((id) => id.toString()),
    bookingDate: vendor.bookingDate ?? "",
    serviceDate: vendor.serviceDate ?? "",
    agreedAmountMinor: vendor.agreedAmountMinor,
    amountPaidMinor,
    balanceMinor: Math.max(0, vendor.agreedAmountMinor - amountPaidMinor),
    payments: vendor.payments.map((payment) => ({
      id: payment._id?.toString() ?? "",
      amountMinor: payment.amountMinor,
      paidOn: payment.paidOn,
      paymentMethod: payment.paymentMethod,
      note: payment.note ?? "",
    })),
    address: vendor.address ?? "",
    notes: vendor.notes ?? "",
    createdAt: vendor.createdAt.toISOString(),
  };
}

async function ensureEventsBelongToWedding(
  weddingId: string,
  eventIds: string[],
) {
  const uniqueIds = [...new Set(eventIds)];
  if (!uniqueIds.length) return [];
  const events = await Event.find({
    _id: { $in: uniqueIds.map((id) => new Types.ObjectId(id)) },
    weddingId: new Types.ObjectId(weddingId),
  })
    .select("_id")
    .lean();
  if (events.length !== uniqueIds.length) {
    throw new AppError(
      "Choose wedding events from this workspace.",
      "EVENT_NOT_FOUND",
      404,
    );
  }
  return uniqueIds.map((id) => new Types.ObjectId(id));
}

async function addEventNames<
  T extends { eventIds: string[]; allEvents: boolean },
>(weddingId: string, vendors: T[]) {
  const eventIds = [...new Set(vendors.flatMap((vendor) => vendor.eventIds))];
  const events = eventIds.length
    ? await Event.find({
        _id: { $in: eventIds.map((id) => new Types.ObjectId(id)) },
        weddingId: new Types.ObjectId(weddingId),
      })
        .select("_id name")
        .lean()
    : [];
  const names = new Map(
    events.map((event) => [event._id.toString(), event.name]),
  );
  return vendors.map((vendor) => ({
    ...vendor,
    eventNames: vendor.allEvents
      ? "All wedding events"
      : vendor.eventIds
          .map((id) => names.get(id))
          .filter(Boolean)
          .join(", ") || "No events assigned",
  }));
}

export async function listVendorsForWedding(weddingId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId)) return [];
  const records = await Vendor.find({
    weddingId: new Types.ObjectId(weddingId),
  })
    .sort({ name: 1, _id: 1 })
    .lean();
  return addEventNames(
    weddingId,
    records.map((record) => toVendor(record as unknown as VendorLike)),
  );
}

export async function getVendorForWedding(weddingId: string, vendorId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(vendorId))
    return null;
  const record = await Vendor.findOne({
    _id: new Types.ObjectId(vendorId),
    weddingId: new Types.ObjectId(weddingId),
  }).lean();
  if (!record) return null;
  return (
    await addEventNames(weddingId, [toVendor(record as unknown as VendorLike)])
  )[0];
}

export async function createVendor(
  weddingId: string,
  input: CreateVendorInput,
) {
  await connectToDatabase();
  const eventIds = input.allEvents
    ? []
    : await ensureEventsBelongToWedding(weddingId, input.eventIds);
  const vendor = await Vendor.create({
    weddingId: new Types.ObjectId(weddingId),
    name: input.name,
    category: input.category,
    contactPerson: input.contactPerson,
    phone: input.phone,
    email: input.email || undefined,
    bookingStatus: input.bookingStatus,
    allEvents: input.allEvents,
    eventIds,
    bookingDate: input.bookingDate || undefined,
    serviceDate: input.serviceDate || undefined,
    agreedAmountMinor: input.agreedAmount * 100,
    payments:
      input.advanceAmount > 0
        ? [
            {
              amountMinor: input.advanceAmount * 100,
              paidOn:
                input.bookingDate || new Date().toISOString().slice(0, 10),
              note: "Advance payment",
            },
          ]
        : [],
    address: input.address || undefined,
    notes: input.notes || undefined,
  });
  return (
    await addEventNames(weddingId, [toVendor(vendor as unknown as VendorLike)])
  )[0];
}

export async function updateVendor(
  weddingId: string,
  vendorId: string,
  input: UpdateVendorInput,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(vendorId))
    return null;
  const current = await Vendor.findOne({
    _id: new Types.ObjectId(vendorId),
    weddingId: new Types.ObjectId(weddingId),
  }).lean();
  if (!current) return null;
  if (input.agreedAmount !== undefined) {
    const paidMinor = current.payments.reduce(
      (total: number, payment: { amountMinor: number }) =>
        total + payment.amountMinor,
      0,
    );
    if (input.agreedAmount * 100 < paidMinor) {
      throw new AppError(
        "Agreed amount cannot be less than the payments already recorded.",
        "AGREED_AMOUNT_BELOW_PAID",
        400,
      );
    }
  }
  const set: Record<string, unknown> = {};
  const unset: Record<string, ""> = {};
  for (const [key, value] of Object.entries(input)) {
    if (
      value === "" &&
      ["email", "bookingDate", "serviceDate", "address", "notes"].includes(key)
    )
      unset[key] = "";
    else if (key === "eventIds" && Array.isArray(value))
      set.eventIds = await ensureEventsBelongToWedding(
        weddingId,
        value as string[],
      );
    else if (key === "allEvents" && typeof value === "boolean") {
      set.allEvents = value;
      if (value) set.eventIds = [];
    } else if (key === "agreedAmount" && typeof value === "number")
      set.agreedAmountMinor = value * 100;
    else if (value !== undefined) set[key] = value;
  }
  const update: {
    $set?: Record<string, unknown>;
    $unset?: Record<string, "">;
  } = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  const vendor = await Vendor.findOneAndUpdate(
    {
      _id: new Types.ObjectId(vendorId),
      weddingId: new Types.ObjectId(weddingId),
    },
    update,
    { new: true, runValidators: true },
  ).lean();
  return vendor
    ? (
        await addEventNames(weddingId, [
          toVendor(vendor as unknown as VendorLike),
        ])
      )[0]
    : null;
}

export async function deleteVendor(weddingId: string, vendorId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(vendorId))
    return false;
  const result = await Vendor.deleteOne({
    _id: new Types.ObjectId(vendorId),
    weddingId: new Types.ObjectId(weddingId),
  });
  return result.deletedCount === 1;
}

export async function addVendorPayment(
  weddingId: string,
  vendorId: string,
  input: CreateVendorPaymentInput,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(vendorId))
    return null;
  const amountMinor = input.amount * 100;
  const vendor = await Vendor.findOneAndUpdate(
    {
      _id: new Types.ObjectId(vendorId),
      weddingId: new Types.ObjectId(weddingId),
      $expr: {
        $lte: [
          { $add: [{ $sum: "$payments.amountMinor" }, amountMinor] },
          "$agreedAmountMinor",
        ],
      },
    },
    {
      $push: {
        payments: {
          amountMinor,
          paidOn: input.paidOn,
          paymentMethod: input.paymentMethod,
          note: input.note,
        },
      },
    },
    { new: true, runValidators: true },
  );
  if (!vendor) {
    const exists = await Vendor.exists({
      _id: new Types.ObjectId(vendorId),
      weddingId: new Types.ObjectId(weddingId),
    });
    if (!exists) return null;
    throw new AppError(
      "Payment cannot exceed the remaining balance.",
      "PAYMENT_EXCEEDS_BALANCE",
      400,
    );
  }
  return (
    await addEventNames(weddingId, [toVendor(vendor as unknown as VendorLike)])
  )[0];
}
