/**
 * QA Race Test — POST /api/mcu_booking (Booking Create)
 *
 * Sends concurrent booking creates for the same facility + date.
 *
 * Run:
 *   source .env && k6 run --vus 50 --iterations 1 booking-create.js
 *
 * Edit payload: payloads/booking-create.json
 */

import { api, classifyResponse } from './lib/http.js';
import { loadPayload, applyPayloadTemplate, uniquePatient } from './lib/helpers.js';

const payloadTemplate = loadPayload('./payloads/booking-create.json');

export default function () {
  const patient = uniquePatient(__VU, __ITER);
  const body = applyPayloadTemplate(payloadTemplate, patient);
  classifyResponse(api('POST', '/api/mcu_booking', body));
}
