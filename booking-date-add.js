/**
 * QA Race Test — POST /api/mcu_booking/package-date-booking
 *
 * Sends concurrent date assignments for the same facility + date.
 *
 * Required in .env:
 *   PACKAGE_SALE_IDS=id1,id2,id3
 *
 * Run:
 *   source .env && k6 run --vus 50 --iterations 1 booking-date-add.js
 *
 * Edit payload: payloads/booking-date-add.json
 */

import { config } from './lib/config.js';
import { api, classifyResponse } from './lib/http.js';
import { loadPayload, applyPayloadTemplate, pickId } from './lib/helpers.js';

const payloadTemplate = loadPayload('./payloads/booking-date-add.json');

export function setup() {
  if (!config.packageSaleIds.length) {
    throw new Error('Set PACKAGE_SALE_IDS in .env (comma-separated package sale ids).');
  }
}

export default function () {
  const packageSaleId = pickId(config.packageSaleIds, __VU, 'PACKAGE_SALE_IDS');
  const body = applyPayloadTemplate(payloadTemplate, { PACKAGE_SALE_ID: packageSaleId });

  classifyResponse(api('POST', '/api/mcu_booking/package-date-booking', body));
}
