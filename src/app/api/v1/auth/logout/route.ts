import { NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { authErrorResponse } from "@/lib/http/auth-error-response";
import { successResponse } from "@/lib/http/api-response";
import { revokeSession } from "@/modules/auth/auth.service";
import { clearSessionCookie, verifySameOrigin } from "../route-utils";

export async function POST(request: NextRequest) {
  const originError = verifySameOrigin(request);
  if (originError) return originError;

  const token = request.cookies.get(serverEnv.SESSION_COOKIE_NAME)?.value;

  try {
    if (token) await revokeSession(token);
    return clearSessionCookie(successResponse({ message: "Signed out." }));
  } catch (error) {
    return clearSessionCookie(authErrorResponse(error));
  }
}
