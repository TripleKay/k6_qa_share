/**
 * QA race test configuration — override via environment variables or .env
 */

function futureDate(daysAhead) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function parseCsv(value) {
  if (!value) return [];
  return value.split(',').map((v) => v.trim()).filter(Boolean);
}

export const config = {
  baseUrl: __ENV.BASE_URL || 'http://localhost:8000',
  authToken: __ENV.AUTH_TOKEN || '',

  facilityId: __ENV.FACILITY_ID || '1',
  packageId: __ENV.PACKAGE_ID || '1',
  bookingDate: __ENV.BOOKING_DATE || futureDate(14),
  alternateBookingDate: __ENV.ALTERNATE_BOOKING_DATE || futureDate(21),

  capacityLimit: Number(__ENV.CAPACITY_LIMIT || 10),
  capacityUpdateTotalCount: Number(__ENV.CAPACITY_UPDATE_TOTAL_COUNT || 15),

  timeout: __ENV.HTTP_TIMEOUT || '30s',

  bookingIds: parseCsv(__ENV.BOOKING_IDS),
  packageSaleIds: parseCsv(__ENV.PACKAGE_SALE_IDS),
};
