const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api"
).replace(/\/$/, "");

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}


function getErrorMessage(body: unknown, fallback: string): string {
  if (typeof body !== "object" || body === null) return fallback;

  const data = body as Record<string, unknown>;
  const error = data.error;

  if (typeof error === "string") return error;

  // Zod validation errors are returned as an array of issue objects.
  if (Array.isArray(error)) {
    const messages = error
      .map((issue) => {
        if (typeof issue === "object" && issue !== null && "message" in issue) {
          return issue.message;
        }
        return null;
      })
      .filter((message): message is string => typeof message === "string");

    if (messages.length > 0) return messages.join(" ");
  }

  if (typeof data.message === "string") return data.message;
  return fallback;
}

export async function postAuth<T>(
  path: string,
  payload: Record<string, string>,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AuthApiError(
      getErrorMessage(body, `Request failed (${response.status}).`),
      response.status,
    );
  }

  return body as T;
}

export function safeRedirectPath(value: string | null): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return null;
  }

  try {
    const url = new URL(value, "https://local.invalid");
    if (url.origin !== "https://local.invalid") return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}





export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "same-origin",
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AuthApiError(
      getErrorMessage(body, `Request failed (${response.status}).`),
      response.status,
    );
  }
  return body as T;
}

export function redirectToLogin() {
  const next = `${window.location.pathname}${window.location.search}`;
  window.location.assign(`/login?next=${encodeURIComponent(next)}`);
}