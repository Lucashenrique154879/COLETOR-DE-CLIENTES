const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T | null }> {
  const resp = await fetch(url, init);
  let data: T | null = null;
  try {
    data = (await resp.json()) as T;
  } catch {
    data = null;
  }
  return { ok: resp.ok, status: resp.status, data };
}

export function getJson<T>(url: string) {
  return request<T>(url);
}

export function postJson<T>(url: string, body: unknown) {
  return request<T>(url, { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(body) });
}

export function putJson<T>(url: string, body: unknown) {
  return request<T>(url, { method: 'PUT', headers: JSON_HEADERS, body: JSON.stringify(body) });
}

export function deleteJson<T>(url: string) {
  return request<T>(url, { method: 'DELETE' });
}
