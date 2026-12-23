import mongoose, { Schema, type InferSchemaType } from "mongoose";

const weddingSchema = new Schema(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    managerIds: {
      type: [Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
    brideName: { type: String, required: true, trim: true, maxlength: 100 },
    groomName: { type: String, required: true, trim: true, maxlength: 100 },
    weddingTitle: { type: String, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000 },
    weddingDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    timezone: { type: String, required: true, default: "Asia/Kolkata" },
    location: {
      city: { type: String, trim: true, maxlength: 100 },
      state: { type: String, trim: true, maxlength: 100 },
      country: { type: String, trim: true, maxlength: 100 },
    },
    totalBudgetMinor: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },
    currency: { type: String, required: true, default: "INR", enum: ["INR"] },
    status: {
      type: String,
      required: true,
      enum: ["active", "deleting"],
      default: "active",
    },
  },
  { timestamps: true, collection: "weddings" },
);

weddingSchema.index({ managerIds: 1 });

export type WeddingRecord = InferSchemaType<typeof weddingSchema>;

export const Wedding =
  mongoose.models.Wedding || mongoose.model("Wedding", weddingSchema);
