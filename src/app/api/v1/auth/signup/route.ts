import { NextRequest } from "next/server";
import { signupSchema } from "@/modules/auth/auth.schemas";
import { registerUser } from "@/modules/auth/auth.service";
import { checkAuthRateLimit, requestAddress } from "@/modules/auth/rate-limit";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { setSessionCookie, verifySameOrigin } from "../route-utils";

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const rateLimit = checkAuthRateLimit(
    "signup",
    requestAddress(request.headers),
  );
  if (!rateLimit.allowed) {
    return errorResponse(
      "Too many account creation attempts. Try again later.",
      "RATE_LIMITED",
      429,
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse(
      "Request body must be valid JSON.",
      "INVALID_JSON",
      400,
    );
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      "Check your name, email, and password. Use at least 8 characters with uppercase, lowercase, number, and special character; passwords must match.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const result = await registerUser(parsed.data);
    const response = successResponse({ user: result.user }, 201);
    return setSessionCookie(response, result.token);
  } catch (error) {
    return authErrorResponse(error);
  }
}
