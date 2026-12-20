const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

function parseDateOnly(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }

  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (
    !Number.isFinite(timestamp) ||
    new Date(timestamp).toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return timestamp;
}

export function getStayNights(
  arrivalDate: string,
  departureDate: string,
): number | null {
  const arrival = parseDateOnly(arrivalDate);
  const departure = parseDateOnly(departureDate);
  if (arrival === null || departure === null || departure <= arrival) {
    return null;
  }

  return (departure - arrival) / MILLISECONDS_PER_DAY;
}

export function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10);
}
