import "server-only";

import { Types } from "mongoose";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/models/event.model";
import { Task } from "@/models/task.model";
import type {
  CreateTaskInput,
  TaskCategory,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
} from "./task.schemas";

export type TaskSummary = {
  id: string;
  eventId: string | null;
  title: string;
  category: TaskCategory;
  description?: string;
  assignedPerson?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type TaskData = {
  _id: Types.ObjectId;
  eventId?: Types.ObjectId | null;
  title: string;
  category: string;
  description?: string;
  assignedPerson?: string;
  dueDate?: string;
  priority: string;
  status: string;
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

function toTaskSummary(task: TaskData): TaskSummary {
  return {
    id: task._id.toString(),
    eventId: task.eventId?.toString() ?? null,
    title: task.title,
    category: task.category as TaskCategory,
    description: task.description,
    assignedPerson: task.assignedPerson,
    dueDate: task.dueDate,
    priority: task.priority as TaskPriority,
    status: task.status as TaskStatus,
    completedAt: task.completedAt?.toISOString() ?? null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

async function assertEventBelongsToWedding(
  weddingId: string,
  eventId?: string | null,
) {
  if (!eventId) return;
  if (!Types.ObjectId.isValid(eventId)) {
    throw new AppError("Select a valid wedding event.", "EVENT_NOT_FOUND", 404);
  }
  const exists = await Event.exists({
    _id: new Types.ObjectId(eventId),
    weddingId: new Types.ObjectId(weddingId),
  });
  if (!exists)
    throw new AppError(
      "Select an event from this wedding workspace.",
      "EVENT_NOT_FOUND",
      404,
    );
}

export async function listTasksForWedding(weddingId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId)) return [];
  const tasks = await Task.find({
    weddingId: new Types.ObjectId(weddingId),
  }).lean();
  return tasks.map((task) => toTaskSummary(task as TaskData));
}

export async function getTaskForWedding(weddingId: string, taskId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(taskId))
    return null;
  const task = await Task.findOne({
    _id: new Types.ObjectId(taskId),
    weddingId: new Types.ObjectId(weddingId),
  }).lean();
  return task ? toTaskSummary(task as TaskData) : null;
}

export async function createTask(weddingId: string, input: CreateTaskInput) {
  await connectToDatabase();
  await assertEventBelongsToWedding(weddingId, input.eventId);
  const task = await Task.create({
    weddingId: new Types.ObjectId(weddingId),
    title: input.title,
    category: input.category,
    priority: input.priority,
    status: input.status,
    ...(input.eventId ? { eventId: new Types.ObjectId(input.eventId) } : {}),
    ...(input.description ? { description: input.description } : {}),
    ...(input.assignedPerson ? { assignedPerson: input.assignedPerson } : {}),
    ...(input.dueDate ? { dueDate: input.dueDate } : {}),
    ...(input.status === "completed" ? { completedAt: new Date() } : {}),
  });
  return toTaskSummary(task as TaskData);
}

export async function updateTaskForWedding(
  weddingId: string,
  taskId: string,
  input: UpdateTaskInput,
) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(taskId))
    return null;
  if (input.eventId !== undefined)
    await assertEventBelongsToWedding(weddingId, input.eventId);
  const set: Record<string, unknown> = {};
  const unset: Record<string, ""> = {};
  for (const [key, value] of Object.entries(input)) {
    if (key === "status") {
      set.status = value;
      if (value === "completed") set.completedAt = new Date();
      else unset.completedAt = "";
    } else if (key === "eventId") {
      if (value) set.eventId = new Types.ObjectId(value);
      else unset.eventId = "";
    } else if (value === null || value === "") {
      unset[key] = "";
    } else if (value !== undefined) {
      set[key] = value;
    }
  }
  const update: {
    $set?: Record<string, unknown>;
    $unset?: Record<string, "">;
  } = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  const task = await Task.findOneAndUpdate(
    {
      _id: new Types.ObjectId(taskId),
      weddingId: new Types.ObjectId(weddingId),
    },
    update,
    { new: true, runValidators: true },
  ).lean();
  return task ? toTaskSummary(task as TaskData) : null;
}

export async function deleteTaskForWedding(weddingId: string, taskId: string) {
  await connectToDatabase();
  if (!Types.ObjectId.isValid(weddingId) || !Types.ObjectId.isValid(taskId))
    return false;
  const result = await Task.deleteOne({
    _id: new Types.ObjectId(taskId),
    weddingId: new Types.ObjectId(weddingId),
  });
  return result.deletedCount === 1;
}
