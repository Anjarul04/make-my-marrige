import { NextResponse, type NextRequest } from "next/server";
import { serverEnv } from "@/config/env";
import { errorResponse } from "@/lib/http/api-response";

export function verifySameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return errorResponse("Request origin is required.", "INVALID_ORIGIN", 403);
  }

  try {
    if (new URL(origin).origin !== new URL(request.url).origin) {
      return errorResponse(
        "Request origin is not allowed.",
        "INVALID_ORIGIN",
        403,
      );
    }
  } catch {
    return errorResponse(
      "Request origin is not allowed.",
      "INVALID_ORIGIN",
      403,
    );
  }

  return null;
}

export function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAge = serverEnv.SESSION_MAX_AGE,
) {
  response.cookies.set(serverEnv.SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: serverEnv.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(serverEnv.SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: serverEnv.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
