import mongoose, { Schema, type InferSchemaType } from "mongoose";

const guestEventSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
    },
    guestId: { type: Schema.Types.ObjectId, ref: "Guest", required: true },
    eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    rsvpStatus: {
      type: String,
      required: true,
      enum: ["pending", "attending", "not_attending", "maybe"],
      default: "pending",
    },
    plusOnesAllowed: { type: Number, required: true, min: 0, default: 0 },
    plusOnesAttending: { type: Number, required: true, min: 0, default: 0 },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "guestEvents" },
);

guestEventSchema.index(
  { weddingId: 1, guestId: 1, eventId: 1 },
  { unique: true },
);
guestEventSchema.index({ weddingId: 1, eventId: 1, rsvpStatus: 1 });

export type GuestEventRecord = InferSchemaType<typeof guestEventSchema>;

export const GuestEvent =
  mongoose.models.GuestEvent || mongoose.model("GuestEvent", guestEventSchema);
