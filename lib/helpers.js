import { config } from './config.js';

export function loadPayload(relativePath) {
  return JSON.parse(open(relativePath));
}

export function applyPayloadTemplate(payloadTemplate, extra = {}) {
  const values = {
    FACILITY_ID: config.facilityId,
    PACKAGE_ID: config.packageId,
    BOOKING_DATE: config.bookingDate,
    ALTERNATE_BOOKING_DATE: config.alternateBookingDate,
    CAPACITY_LIMIT: String(config.capacityLimit),
    CAPACITY_UPDATE_TOTAL_COUNT: String(config.capacityUpdateTotalCount),
    BOOKING_ID: extra.BOOKING_ID || '',
    PACKAGE_SALE_ID: extra.PACKAGE_SALE_ID || '',
    ...extra,
  };

  let raw = JSON.stringify(payloadTemplate);
  Object.keys(values).forEach((key) => {
    raw = raw.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(values[key]));
  });

  return JSON.parse(raw);
}

export function uniquePatient(vu, iter) {
  const suffix = `${vu}-${iter}-${Date.now()}`;
  const digits = suffix.replace(/\D/g, '').slice(-9).padStart(9, '0');

  return {
    PATIENT_NAME: `K6 QA Race ${suffix}`,
    PATIENT_PHONE: `09${digits}`,
    IDENTITY_NUMBER: `12/QA(N)${String(vu).padStart(4, '0')}${String(iter).padStart(4, '0')}`,
  };
}

export function pickId(ids, vu, envName = 'BOOKING_IDS') {
  if (!ids.length) {
    throw new Error(`Set ${envName} in .env (comma-separated ids).`);
  }
  return ids[(vu - 1) % ids.length];
}
