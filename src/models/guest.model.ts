import mongoose, { Schema, type InferSchemaType } from "mongoose";

const guestSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
    },
    householdId: {
      type: Schema.Types.ObjectId,
      ref: "Household",
      default: null,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, trim: true, maxlength: 24 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    relationship: { type: String, trim: true, maxlength: 100 },
    category: {
      type: String,
      required: true,
      enum: ["family", "friends", "relatives", "vip", "other"],
      default: "other",
    },
    side: {
      type: String,
      required: true,
      enum: ["bride_side", "groom_side", "both_sides", "friends", "other"],
      default: "other",
    },
    guestCount: { type: Number, required: true, min: 1, default: 1 },
    foodPreference: {
      type: String,
      enum: [
        "vegetarian",
        "non_vegetarian",
        "vegan",
        "jain",
        "other",
        "unspecified",
      ],
      default: "unspecified",
    },
    notes: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true, collection: "guests" },
);

guestSchema.index({ weddingId: 1, name: 1 });
guestSchema.index({ weddingId: 1, householdId: 1 });

export type GuestRecord = InferSchemaType<typeof guestSchema>;

export const Guest =
  mongoose.models.Guest || mongoose.model("Guest", guestSchema);
