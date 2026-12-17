import mongoose, { Schema, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      unique: true,
    },
    passwordHash: { type: String, required: true, select: false },
    emailVerifiedAt: { type: Date, default: null },
    activeWeddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      required: true,
    },
  },
  { timestamps: true, collection: "users" },
);

export type UserRecord = InferSchemaType<typeof userSchema>;

export const User = mongoose.models.User || mongoose.model("User", userSchema);
