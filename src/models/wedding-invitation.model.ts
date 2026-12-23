import mongoose, { Schema, type InferSchemaType } from "mongoose";

const weddingInvitationSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
      index: true,
    },
    invitedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    role: { type: String, enum: ["manager"], required: true },
    tokenHash: { type: String, required: true, unique: true, select: false },
    expiresAt: { type: Date, required: true },
    acceptedAt: { type: Date, default: null },
    acceptedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    declinedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "weddingInvitations" },
);

export type WeddingInvitationRecord = InferSchemaType<
  typeof weddingInvitationSchema
>;

export const WeddingInvitation =
  mongoose.models.WeddingInvitation ||
  mongoose.model("WeddingInvitation", weddingInvitationSchema);
