import { z } from 'zod';

/** Standard JSON response shape. */
export function json<T>(data: T, init?: ResponseInit): Response {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...(init?.headers ?? {}),
    },
  });
}

/** Standard error response. */
export function jsonError(
  message: string,
  status = 400,
  details?: unknown,
): Response {
  return json({ error: { message, details } }, { status });
}

/**
 * Parse and validate a JSON request body using a Zod schema. Returns either
 * the parsed value or a 400 response, ready to be returned from a handler.
 */
export async function parseJsonBody<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<{ ok: true; data: T } | { ok: false; response: Response }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: jsonError('Invalid JSON body', 400) };
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    return {
      ok: false,
      response: jsonError('Invalid request body', 400, result.error.flatten()),
    };
  }
  return { ok: true, data: result.data };
}
