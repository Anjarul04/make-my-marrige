import "server-only";

import { z } from "zod";

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  MONGODB_URI: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^mongodb(\+srv)?:\/\//, "Must be a MongoDB connection URI")
      .optional(),
  ),
  MONGODB_DB_NAME: z.string().trim().min(1).default("make_my_marriage"),
  SESSION_COOKIE_NAME: z.preprocess(
    emptyToUndefined,
    z
      .string()
      .regex(/^[A-Za-z0-9_-]+$/)
      .default("mmm_session"),
  ),
  SESSION_MAX_AGE: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .int()
      .positive()
      .default(60 * 60 * 24 * 7),
  ),
  RESEND_API_KEY: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(1).optional(),
  ),
  RESEND_FROM_EMAIL: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(3).optional(),
  ),
  GMAIL_SMTP_USER: z.preprocess(
    emptyToUndefined,
    z.string().trim().email().optional(),
  ),
  GMAIL_SMTP_APP_PASSWORD: z.preprocess(
    emptyToUndefined,
    z.string().trim().optional(),
  ),
  APP_BASE_URL: z.preprocess(
    emptyToUndefined,
    z.string().url().default("http://localhost:3000"),
  ),
});

export const serverEnv = serverEnvSchema.parse(process.env);
