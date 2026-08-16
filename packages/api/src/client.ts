import { z } from 'zod';

export interface ApiError extends Error {
  status: number;
  payload?: unknown;
}

interface ApiFetchOptions<TResp> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  responseSchema?: z.ZodType<TResp>;
  signal?: AbortSignal;
  headers?: HeadersInit;
}

/**
 * Tiny typed fetch wrapper. Use it from client components or non-RSC code.
 *
 *   const data = await apiFetch('/api/media/upload-intent', {
 *     method: 'POST',
 *     body: payload,
 *     responseSchema: UploadIntentResponseSchema,
 *   });
 */
export async function apiFetch<TResp = unknown>(
  url: string,
  options: ApiFetchOptions<TResp> = {},
): Promise<TResp> {
  const res = await fetch(url, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(options.headers ?? {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const text = await res.text();
  const payload = text ? safeJsonParse(text) : undefined;

  if (!res.ok) {
    const err: ApiError = Object.assign(new Error(`API ${res.status} ${url}`), {
      status: res.status,
      payload,
    });
    throw err;
  }

  if (options.responseSchema) {
    return options.responseSchema.parse(payload);
  }
  return payload as TResp;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
