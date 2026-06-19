/**
 * QA Race Test — DELETE /api/mcu_booking/{id} (Booking Cancel)
 *
 * Sends concurrent cancellations against pre-existing bookings.
 *
 * Required in .env:
 *   BOOKING_IDS=id1,id2,id3
 *
 * Run:
 *   source .env && k6 run --vus 50 --iterations 1 booking-cancel.js
 *
 * Edit payload: payloads/booking-cancel.json
 */

import { config } from './lib/config.js';
import { api, classifyResponse } from './lib/http.js';
import { loadPayload, applyPayloadTemplate, pickId } from './lib/helpers.js';

const payloadTemplate = loadPayload('./payloads/booking-cancel.json');

export function setup() {
  if (!config.bookingIds.length) {
    throw new Error('Set BOOKING_IDS in .env (comma-separated booking ids).');
  }
}

export default function () {
  const bookingId = pickId(config.bookingIds, __VU, 'BOOKING_IDS');
  const body = applyPayloadTemplate(payloadTemplate);
  body.cancel_remark = `QA cancel vu=${__VU}`;

  classifyResponse(api('DELETE', `/api/mcu_booking/${bookingId}`, body));
}
