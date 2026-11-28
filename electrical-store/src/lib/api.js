export function buildQuery(params) {
  if (!params) return '';
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

export async function api(path, optionsOrBody, signal) {
  let method = 'GET';
  let bodyPayload = undefined;
  const headers = {};

  if (optionsOrBody) {
    if (
      typeof optionsOrBody === 'object' &&
      optionsOrBody !== null &&
      'method' in optionsOrBody &&
      ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(String(optionsOrBody.method).toUpperCase())
    ) {
      method = String(optionsOrBody.method).toUpperCase();
      const rawBody = optionsOrBody.data !== undefined ? optionsOrBody.data : optionsOrBody.body;
      if (rawBody !== undefined) {
        bodyPayload = JSON.stringify(rawBody);
        headers['Content-Type'] = 'application/json';
      }
    } else {
      method = 'POST';
      bodyPayload = JSON.stringify(optionsOrBody);
      headers['Content-Type'] = 'application/json';
    }
  }

  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: Object.keys(headers).length > 0 ? headers : undefined,
    body: bodyPayload,
    signal,
  });

  let data = await res.json().catch(() => ({}));
  if (data?.error && typeof data.error !== 'string') {
    data = { ...data, error: data.error.message ?? 'Yêu cầu thất bại' };
  }
  return { ok: res.ok, status: res.status, data };
}

export async function apiGet(path, params, signal) {
  return api(path + buildQuery(params), undefined, signal);
}
