import { API_URL } from "@/lib/api";

/** Événement émis quand l'API refuse le jeton (session expirée). */
export const SESSION_EXPIRED_EVENT = "auth:session-expired";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const getToken = () => localStorage.getItem("token");

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Joint le jeton et signale une session expirée en cas de 401. */
  auth?: boolean;
  /** Le serveur gratuit peut mettre une minute à se réveiller. */
  timeoutMs?: number;
}

/**
 * Appel à l'API : JSON ou FormData, délai maximum, messages d'erreur en français.
 * Lève une ApiError dont le message peut être affiché tel quel.
 */
export async function apiRequest<T = unknown>(
  path: string,
  { method = "GET", body, auth = false, timeoutMs = 75_000 }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    payload = body; // le navigateur définit lui-même le Content-Type
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  if (auth) {
    const token = getToken();
    if (!token) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
      throw new ApiError(401, "Session expirée, reconnecte-toi");
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: payload,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError(0, "Le serveur met trop de temps à répondre. Réessaie dans un instant.");
    }
    throw new ApiError(0, "Impossible de joindre le serveur. Vérifie ta connexion et réessaie.");
  } finally {
    window.clearTimeout(timer);
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && auth) {
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    throw new ApiError(401, "Session expirée, reconnecte-toi");
  }

  if (!response.ok) {
    const message =
      (data && typeof data.message === "string" && data.message) ||
      (response.status === 429
        ? "Trop de tentatives. Réessaie plus tard."
        : "Une erreur est survenue. Réessaie.");
    throw new ApiError(response.status, message);
  }

  return data as T;
}

/** Message lisible pour n'importe quelle erreur. */
export const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : "Une erreur est survenue.";
