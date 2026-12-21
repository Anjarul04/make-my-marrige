import { NextRequest } from "next/server";
import { loginSchema } from "@/modules/auth/auth.schemas";
import { authenticateUser } from "@/modules/auth/auth.service";
import { checkAuthRateLimit, requestAddress } from "@/modules/auth/rate-limit";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { errorResponse, successResponse } from "@/lib/http/api-response";
import { setSessionCookie, verifySameOrigin } from "../route-utils";

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const rateLimit = checkAuthRateLimit(
    "login",
    requestAddress(request.headers),
  );
  if (!rateLimit.allowed) {
    return errorResponse(
      "Too many sign-in attempts. Try again later.",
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return errorResponse(
      "Check your email and password.",
      "VALIDATION_ERROR",
      400,
    );
  }

  try {
    const result = await authenticateUser(parsed.data);
    const response = successResponse({
      user: result.user,
      hasWedding: result.hasWedding,
    });
    return setSessionCookie(
      response,
      result.token,
      parsed.data.rememberMe ? undefined : 60 * 60 * 12,
    );
  } catch (error) {
    return authErrorResponse(error);
  }
}
