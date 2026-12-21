import "server-only";

import argon2 from "argon2";
import { createHash, randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { serverEnv } from "@/config/env";
import { AppError } from "@/lib/app-error";
import { connectToDatabase } from "@/lib/mongodb";
import { Session } from "@/models/session.model";
import { User } from "@/models/user.model";
import type { LoginInput, SignupInput } from "./auth.schemas";

export type PublicUser = {
  id: string;
  fullName: string;
  email: string;
};

type AuthResult = { token: string; user: PublicUser; hasWedding: boolean };

export type CurrentUser = PublicUser & { activeWeddingId: string | null };

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function createSession(
  userId: Types.ObjectId,
  maxAge = serverEnv.SESSION_MAX_AGE,
): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + maxAge * 1000);

  await Session.create({ userId, tokenHash: hashToken(token), expiresAt });
  return token;
}

function publicUser(user: {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
}): PublicUser {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
  };
}

export async function authenticateUser(input: LoginInput): Promise<AuthResult> {
  await connectToDatabase();

  const user = await User.findOne({ email: input.email }).select(
    "+passwordHash",
  );
  const passwordMatches = user
    ? await argon2.verify(user.passwordHash, input.password).catch(() => false)
    : false;

  if (!user || user.status !== "active" || !passwordMatches) {
    throw new AppError(
      "Email or password is incorrect.",
      "INVALID_CREDENTIALS",
      401,
    );
  }

  const token = await createSession(
    user._id,
    input.rememberMe ? serverEnv.SESSION_MAX_AGE : 60 * 60 * 12,
  );
  return {
    token,
    user: publicUser(user),
    hasWedding: Boolean(user.activeWeddingId),
  };
}

export async function registerUser(input: SignupInput): Promise<AuthResult> {
  await connectToDatabase();

  const existingUser = await User.exists({ email: input.email });
  if (existingUser) {
    throw new AppError(
      "An account with this email already exists.",
      "EMAIL_IN_USE",
      409,
    );
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  const user = await User.create({
    fullName: input.fullName,
    email: input.email,
    passwordHash,
    status: "active",
    activeWeddingId: null,
  }).catch((error: unknown) => {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        "An account with this email already exists.",
        "EMAIL_IN_USE",
        409,
      );
    }
    throw error;
  });

  let token: string;
  try {
    token = await createSession(user._id);
  } catch (error) {
    // Avoid leaving an account that cannot complete signup without a session.
    await Promise.allSettled([
      Session.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id }),
    ]);
    throw error;
  }

  return { token, user: publicUser(user), hasWedding: false };
}

export async function revokeSession(token: string): Promise<void> {
  await connectToDatabase();
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

export async function getCurrentUser(
  token: string | undefined,
): Promise<CurrentUser | null> {
  if (!token) return null;

  await connectToDatabase();
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();

  if (!session) return null;

  const user = await User.findOne({
    _id: session.userId,
    status: "active",
  }).select("fullName email activeWeddingId");

  if (!user) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }

  await Session.updateOne(
    { _id: session._id },
    { $set: { lastUsedAt: new Date() } },
  );
  return {
    ...publicUser(user),
    activeWeddingId: user.activeWeddingId?.toString() ?? null,
  };
}
