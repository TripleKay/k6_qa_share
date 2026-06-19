/**
 * QA Race Test — POST /api/capacity/update
 *
 * Sends concurrent total_count updates for the same facility + date.
 *
 * Run:
 *   source .env && k6 run --vus 50 --iterations 1 capacity-update.js
 *
 * Edit payload: payloads/capacity-update.json
 */

import { api, classifyResponse } from './lib/http.js';
import { loadPayload, applyPayloadTemplate } from './lib/helpers.js';

const payloadTemplate = loadPayload('./payloads/capacity-update.json');

export default function () {
  const body = applyPayloadTemplate(payloadTemplate);
  body.total_count = Number(body.total_count);
  classifyResponse(api('POST', '/api/capacity/update', body));
}
