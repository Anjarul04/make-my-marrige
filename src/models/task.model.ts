import mongoose, { Schema, type InferSchemaType } from "mongoose";

const taskSchema = new Schema(
  {
    weddingId: {
      type: Schema.Types.ObjectId,
      ref: "Wedding",
      required: true,
    },
    eventId: { type: Schema.Types.ObjectId, ref: "Event", default: null },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    category: {
      type: String,
      required: true,
      enum: [
        "venue_decoration",
        "catering_food",
        "clothing_jewellery",
        "photography_videography",
        "invitations",
        "guest_accommodation",
        "transportation",
        "wedding_ceremony",
        "entertainment",
        "other",
      ],
    },
    description: { type: String, trim: true, maxlength: 2000 },
    assignedPerson: { type: String, trim: true, maxlength: 120 },
    dueDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/ },
    priority: {
      type: String,
      required: true,
      enum: ["low", "medium", "high", "urgent"],
    },
    status: {
      type: String,
      required: true,
      enum: ["todo", "in_progress", "completed", "cancelled"],
      default: "todo",
    },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "tasks" },
);

taskSchema.index({ weddingId: 1, status: 1, dueDate: 1 });
taskSchema.index({ weddingId: 1, eventId: 1, dueDate: 1 });

export type TaskRecord = InferSchemaType<typeof taskSchema>;

export const Task = mongoose.models.Task || mongoose.model("Task", taskSchema);
