import mongoose, { Schema, type InferSchemaType } from "mongoose";

const vendorPaymentSchema = new Schema(
  {
    amountMinor: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },
    paidOn: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    paymentMethod: {
      type: String,
      enum: ["upi_bank_transfer", "cheque", "card", "cash"],
    },
    note: { type: String, trim: true, maxlength: 240 },
  },
  { _id: true },
);

const vendorSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: String,
      required: true,
      enum: [
        "Photography & Videography",
        "Catering",
        "Decoration",
        "Makeup Artist",
        "Venue",
        "Wedding Planner",
        "Music & DJ",
        "Transportation",
        "Mehndi Artist",
        "Other Services",
      ],
    },
    contactPerson: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    bookingStatus: {
      type: String,
      required: true,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
    },
    allEvents: { type: Boolean, required: true, default: true },
    eventIds: [{ type: Schema.Types.ObjectId, ref: "Event" }],
    bookingDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ },
    serviceDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ },
    agreedAmountMinor: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
    payments: { type: [vendorPaymentSchema], default: [] },
    address: { type: String, trim: true, maxlength: 300 },
    notes: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true, collection: "vendors" },
);

vendorSchema.index({ weddingId: 1, name: 1 });
vendorSchema.index({ weddingId: 1, category: 1, bookingStatus: 1 });

export type VendorRecord = InferSchemaType<typeof vendorSchema>;

export const Vendor =
  mongoose.models.Vendor || mongoose.model("Vendor", vendorSchema);
