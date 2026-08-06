/** Error thrown when the API answers with a non-2xx status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return String(error);
}

/**
 * Performs a JSON request and throws instead of returning a failed response,
 * so callers can never mistake an API error for a success.
 */
export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch (error) {
    throw new ApiError(0, `Falha de rede ao acessar ${url}: ${errorMessage(error)}`);
  }

  const rawBody = await response.text();
  let parsed: unknown = null;
  if (rawBody) {
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      if (response.ok) {
        throw new ApiError(response.status, `Resposta inválida do servidor em ${url}.`, rawBody.slice(0, 200));
      }
    }
  }

  if (!response.ok) {
    const body = (parsed ?? {}) as { error?: string; details?: string };
    throw new ApiError(
      response.status,
      body.error || `Erro ${response.status} ao acessar ${url}.`,
      body.details
    );
  }

  return parsed as T;
}

export function postJson<T>(url: string, body: unknown): Promise<T> {
  return apiRequest<T>(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

export function putJson<T>(url: string, body: unknown): Promise<T> {
  return apiRequest<T>(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

/** Copies text to the clipboard, propagating failures (denied permission, insecure context). */
export async function copyTextToClipboard(text: string): Promise<void> {
  if (!navigator.clipboard?.writeText) {
    throw new Error('Área de transferência não disponível neste navegador.');
  }
  await navigator.clipboard.writeText(text);
}
