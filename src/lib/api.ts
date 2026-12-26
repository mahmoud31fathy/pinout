import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AppError } from "./errors";

type Context<P> = { params: Promise<P> };

/** Wraps a route so every endpoint reports errors in the same shape. */
export function route<P = Record<string, never>>(handler: (request: Request, params: P) => Promise<Response>) {
  return async (request: Request, context: Context<P>) => {
    try {
      if (request.method !== "GET") rejectOtherSites(request);
      return await handler(request, await context.params);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export function errorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json({ error: { code: error.code, message: error.message, fields: error.fields } }, { status: error.status });
  }
  console.error(error); // The details stay in the server log.
  return NextResponse.json({ error: { code: "server_error", message: "Something failed on our side. Try again in a moment." } }, { status: 500 });
}

/** Browsers send Origin with every change, so a form on another site cannot act for a signed-in person. */
function rejectOtherSites(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    throw new AppError(403, "wrong_origin", "This request came from another site.");
  }
}

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[issue.path.join(".") || "form"] ??= issue.message;
  throw new AppError(422, "invalid_input", Object.values(fields)[0] ?? "Check the form and try again.", fields);
}

export async function parseBody<T extends z.ZodType>(schema: T, request: Request) {
  const body = await request.json().catch(() => {
    throw new AppError(400, "invalid_json", "The request body has to be JSON.");
  });
  return parse(schema, body);
}
