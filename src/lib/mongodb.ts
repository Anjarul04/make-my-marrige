import "server-only";

import mongoose, { type Mongoose } from "mongoose";
import { serverEnv } from "@/config/env";

type MongooseCache = {
  connection: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

declare global {
  var __makeMyMarriageMongoose: MongooseCache | undefined;
}

const cache: MongooseCache =
  globalThis.__makeMyMarriageMongoose ??
  (globalThis.__makeMyMarriageMongoose = {
    connection: null,
    promise: null,
  });

export async function connectToDatabase(): Promise<Mongoose> {
  if (!serverEnv.MONGODB_URI) {
    throw new Error("DATABASE_NOT_CONFIGURED");
  }

  if (cache.connection) return cache.connection;

  cache.promise ??= mongoose
    .connect(serverEnv.MONGODB_URI, { dbName: serverEnv.MONGODB_DB_NAME })
    .then((connection) => connection)
    .catch((error: unknown) => {
      cache.promise = null;
      throw error;
    });

  cache.connection = await cache.promise;
  return cache.connection;
}
