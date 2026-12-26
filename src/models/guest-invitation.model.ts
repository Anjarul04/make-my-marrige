import mongoose, { Schema, type InferSchemaType } from "mongoose";

const guestInvitationSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
      index: true,
    },
    guestId: { type: Schema.Types.ObjectId, ref: "Guest", required: true },
    eventIds: [{ type: Schema.Types.ObjectId, ref: "Event", required: true }],
    tokenHash: { type: String, required: true, unique: true, select: false },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    respondedAt: { type: Date, default: null },
    channel: { type: String, enum: ["email", "whatsapp"], required: true },
  },
  { timestamps: true, collection: "guestInvitations" },
);

export type GuestInvitationRecord = InferSchemaType<
  typeof guestInvitationSchema
>;

export const GuestInvitation =
  mongoose.models.GuestInvitation ||
  mongoose.model("GuestInvitation", guestInvitationSchema);
