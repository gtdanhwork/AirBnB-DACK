export type RoomSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

export interface RoomPaginationParams {
  pageIndex: number;
  pageSize: 12 | 24 | 48;
  keyword: string;
  location: string;
  locationId?: number;
  minPrice?: number;
  maxPrice?: number;
  checkIn: string;
  checkOut: string;
  guests: string;
  category: string;
}

function firstValue(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePrice(value: string | undefined): number | undefined {
  if (!value?.trim()) {
    return undefined;
  }
  const price = Number(value);
  return Number.isFinite(price) && price >= 0 && price <= 2000
    ? price
    : undefined;
}

export async function parseRoomPagination(
  searchParams: RoomSearchParams,
): Promise<RoomPaginationParams> {
  const params = await searchParams;
  const pageIndexValue = Number(firstValue(params.pageIndex));
  const pageSizeValue = Number(firstValue(params.pageSize));
  const locationIdValue = Number(firstValue(params.locationId));
  const locationId =
    Number.isSafeInteger(locationIdValue) && locationIdValue > 0
      ? locationIdValue
      : undefined;
  const minPrice = parsePrice(firstValue(params.minPrice));
  const maxPrice = parsePrice(firstValue(params.maxPrice));
  const guestsValue = Number(firstValue(params.guests));
  const guests =
    Number.isSafeInteger(guestsValue) && guestsValue >= 1 && guestsValue <= 16
      ? String(guestsValue)
      : "";

  return {
    pageIndex:
      Number.isSafeInteger(pageIndexValue) && pageIndexValue > 0
        ? pageIndexValue
        : 1,
    pageSize:
      pageSizeValue === 24 || pageSizeValue === 48 ? pageSizeValue : 12,
    keyword: (firstValue(params.keyword)?.trim() ?? "").slice(0, 100),
    location: (firstValue(params.location)?.trim() ?? "").slice(0, 150),
    locationId,
    minPrice:
      minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice
        ? undefined
        : minPrice,
    maxPrice:
      minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice
        ? undefined
        : maxPrice,
    checkIn: firstValue(params.checkIn) ?? "",
    checkOut: firstValue(params.checkOut) ?? "",
    guests,
    category: firstValue(params.category) ?? "",
  };
}
