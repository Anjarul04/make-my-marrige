import mongoose, { Schema, type InferSchemaType } from "mongoose";

const eventSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    eventType: {
      type: String,
      required: true,
      enum: [
        "engagement",
        "roka",
        "haldi",
        "mehendi",
        "sangeet",
        "wedding",
        "reception",
        "walima",
        "custom",
      ],
    },
    description: { type: String, trim: true, maxlength: 1000 },
    eventDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startTime: { type: String, match: /^\d{2}:\d{2}$/ },
    endTime: { type: String, match: /^\d{2}:\d{2}$/ },
    timezone: { type: String, required: true, maxlength: 80 },
    venue: {
      name: { type: String, trim: true, maxlength: 160 },
      address: { type: String, trim: true, maxlength: 300 },
      city: { type: String, trim: true, maxlength: 100 },
      state: { type: String, trim: true, maxlength: 100 },
      country: { type: String, trim: true, maxlength: 100 },
    },
    estimatedBudgetMinor: {
      type: Number,
      min: 0,
      validate: (value: number | null | undefined) =>
        value == null || Number.isSafeInteger(value),
    },
    status: {
      type: String,
      required: true,
      enum: ["planned", "confirmed", "completed", "cancelled"],
      default: "planned",
    },
  },
  { timestamps: true, collection: "events" },
);

eventSchema.index({ weddingId: 1, eventDate: 1, startTime: 1 });

export type EventRecord = InferSchemaType<typeof eventSchema>;

export const Event =
  mongoose.models.Event || mongoose.model("Event", eventSchema);
