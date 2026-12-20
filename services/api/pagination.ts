import "server-only";

import type { PaginatedResult } from "@/types/dto";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readCount(records: Record<string, unknown>[]): number | null {
  for (const record of records) {
    for (const key of ["totalRow", "totalCount", "totalItems", "totalRecords"]) {
      if (
        typeof record[key] !== "number" &&
        !(typeof record[key] === "string" && record[key].trim())
      ) {
        continue;
      }
      const count = Number(record[key]);
      if (Number.isSafeInteger(count) && count >= 0) {
        return count;
      }
    }
  }
  return null;
}

function readHasNextPage(records: Record<string, unknown>[]): boolean | null {
  for (const record of records) {
    for (const key of ["hasNextPage", "hasNext", "hasMore"]) {
      if (typeof record[key] === "boolean") {
        return record[key];
      }
    }
  }
  return null;
}

export function parsePaginatedResponse<T>(
  response: unknown,
  pageIndex: number,
  pageSize: number,
  parseItem: (value: unknown) => T,
): PaginatedResult<T> {
  const records: Record<string, unknown>[] = [];
  let value = response;
  let items: unknown[] | undefined;

  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(value)) {
      items = value;
      break;
    }
    if (!isRecord(value)) {
      break;
    }

    records.push(value);
    for (const key of [
      "data",
      "items",
      "records",
      "content",
      "users",
      "locations",
      "rooms",
    ]) {
      if (Array.isArray(value[key])) {
        items = value[key];
        break;
      }
    }
    if (items) {
      break;
    }

    let nestedValue: Record<string, unknown> | undefined;
    for (const key of ["content", "data", "result"]) {
      const nested = value[key];
      if (isRecord(nested)) {
        nestedValue = nested;
        break;
      }
    }
    if (!nestedValue) {
      break;
    }
    value = nestedValue;
  }

  if (!items) {
    throw new Error("The service returned an invalid paginated response.");
  }

  const parsedItems = items.map(parseItem);
  const totalCount = readCount(records);
  const hasNextPage =
    totalCount !== null
      ? pageIndex * pageSize < totalCount
      : (readHasNextPage(records) ?? parsedItems.length === pageSize);

  return {
    items: parsedItems,
    pageIndex,
    pageSize,
    totalCount,
    hasNextPage,
  };
}
