import http from 'k6/http';
import { check } from 'k6';
import { config } from './config.js';

export function api(method, path, body = null, extraHeaders = {}) {
  const url = `${config.baseUrl.replace(/\/$/, '')}${path}`;
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...extraHeaders,
  };

  if (config.authToken) {
    headers.Authorization = `Bearer ${config.authToken}`;
  }

  const payload = body === null ? null : JSON.stringify(body);

  return http.request(method, url, payload, {
    headers,
    timeout: config.timeout,
  });
}

export function responseMessage(res) {
  try {
    const body = res.json();
    return body?.message ? String(body.message) : res.body || '';
  } catch (_) {
    return res.body || '';
  }
}

export function classifyResponse(res) {
  const message = responseMessage(res);
  const ok = res.status >= 200 && res.status < 300;
  const lockBusy = res.status === 500 && message.includes('Capacity slot is busy');
  const capacityFull =
    message.includes('Capacity is full') || message.includes('slots available');

  check(res, {
    'response received': (r) => r.status > 0,
    'response under 30s': (r) => r.timings.duration < 30000,
  });

  return { ok, lockBusy, capacityFull, message, status: res.status };
}
