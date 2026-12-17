import { NextResponse } from "next/server";

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json(
    { success: true, data },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export function errorResponse(
  message: string,
  code: string,
  status: number,
  headers?: HeadersInit,
) {
  return NextResponse.json(
    { success: false, message, code },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...Object.fromEntries(new Headers(headers)),
      },
    },
  );
}
