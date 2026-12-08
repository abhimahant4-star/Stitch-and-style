import { NextResponse } from "next/server";
import { ZodError } from "zod";
import mongoose from "mongoose";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(status: number, message: string, details?: unknown) {
  return NextResponse.json({ success: false, message, details }, { status });
}

/** Converts any thrown error into a safe JSON response (never leaks stack traces). */
export function handleError(err: unknown) {
  if (err instanceof ApiError) return fail(err.status, err.message, err.details);
  if (err instanceof ZodError) {
    return fail(422, err.issues[0]?.message ?? "Validation failed", err.flatten().fieldErrors);
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const first = Object.values(err.errors)[0];
    return fail(422, first?.message ?? "Validation failed");
  }
  if (err instanceof mongoose.Error.CastError) return fail(400, "Invalid identifier");
  if (typeof err === "object" && err && "code" in err && (err as { code: number }).code === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue ?? {};
    const field = Object.keys(keyValue)[0] ?? "field";
    return fail(409, `A record with this ${humanize(field)} already exists.`);
  }
  console.error("[api] Unhandled error:", err);
  return fail(500, "Something went wrong. Please try again.");
}

function humanize(field: string) {
  return field.replace(/([A-Z])/g, " $1").toLowerCase().trim();
}

/** Wraps a route handler with uniform error handling. */
export function withErrors<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (err) {
      return handleError(err);
    }
  };
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "Invalid JSON body");
  }
}

export function assertObjectId(id: string) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid identifier");
}

export function escapeRegex(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
