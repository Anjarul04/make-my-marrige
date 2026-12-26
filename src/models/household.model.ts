import mongoose, { Schema, type InferSchemaType } from "mongoose";

const householdSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
    },
    householdName: { type: String, required: true, trim: true, maxlength: 120 },
    address: {
      city: { type: String, trim: true, maxlength: 100 },
      state: { type: String, trim: true, maxlength: 100 },
      country: { type: String, trim: true, maxlength: 100 },
    },
    notes: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true, collection: "households" },
);

householdSchema.index({ weddingId: 1, householdName: 1 });

export type HouseholdRecord = InferSchemaType<typeof householdSchema>;

export const Household =
  mongoose.models.Household || mongoose.model("Household", householdSchema);
