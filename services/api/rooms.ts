import "server-only";

import type { PaginatedResult, RoomDetail, RoomListing } from "@/types/dto";
import { apiClient } from "./api-client";
import { getRoomRating } from "./comments";
import { parsePaginatedResponse } from "./pagination";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRoom(value: unknown): RoomListing {
  const price =
    isRecord(value) &&
    (typeof value.giaTien === "number" ||
      (typeof value.giaTien === "string" && value.giaTien.trim()))
      ? Number(value.giaTien)
      : Number.NaN;
  if (
    !isRecord(value) ||
    !Number.isSafeInteger(Number(value.id)) ||
    Number(value.id) < 1 ||
    typeof value.tenPhong !== "string" ||
    !value.tenPhong.trim() ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    throw new Error("The room service returned an invalid room record.");
  }

  const locationId = Number(value.maViTri);
  const imageUrl =
    typeof value.hinhAnh === "string" && value.hinhAnh.trim()
      ? value.hinhAnh.trim()
      : undefined;

  return {
    id: Number(value.id),
    tenPhong: value.tenPhong.trim(),
    giaTien: price,
    ...(Number.isSafeInteger(Number(value.khach)) && Number(value.khach) >= 1
      ? { khach: Number(value.khach) }
      : {}),
    ...(Number.isSafeInteger(locationId) && locationId > 0
      ? { maViTri: locationId }
      : {}),
    ...(imageUrl ? { hinhAnh: imageUrl } : {}),
  };
}

function unwrapRoomRecord(response: unknown): Record<string, unknown> {
  let value = response;
  for (let depth = 0; depth < 5; depth += 1) {
    if (!isRecord(value)) {
      break;
    }
    if (
      typeof value.tenPhong === "string" ||
      typeof value.id === "number" ||
      typeof value.id === "string"
    ) {
      return value;
    }

    let nestedRecord: Record<string, unknown> | undefined;
    for (const key of ["content", "data", "result", "room"]) {
      const nested = value[key];
      if (isRecord(nested)) {
        nestedRecord = nested;
        break;
      }
    }
    if (!nestedRecord) {
      break;
    }
    value = nestedRecord;
  }

  throw new Error("The room service returned an invalid room record.");
}

export async function getRoomById(roomId: number): Promise<RoomDetail> {
  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    throw new Error("A valid room ID is required.");
  }
  const response = await apiClient.get<unknown>(`/api/phong-thue/${roomId}`);
  const record = unwrapRoomRecord(response);
  const listing = parseRoom(record);
  if (listing.id !== roomId) {
    throw new Error("The room service returned a mismatched room ID.");
  }

  return {
    ...record,
    ...listing,
    moTa: typeof record.moTa === "string" ? record.moTa : "",
    phongNgu: parseOptionalCount(record.phongNgu),
    giuong: parseOptionalCount(record.giuong),
    phongTam: parseOptionalCount(record.phongTam),
    mayGiat: record.mayGiat === true,
    banLa: record.banLa === true,
    tivi: record.tivi === true,
    dieuHoa: record.dieuHoa === true,
    wifi: record.wifi === true,
    bep: record.bep === true,
    doXe: record.doXe === true,
    hoBoi: record.hoBoi === true,
    banUi: record.banUi === true,
  };
}

function parseOptionalCount(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  const count = Number(value);
  return Number.isSafeInteger(count) && count >= 0 ? count : undefined;
}

export async function getFeaturedRooms(
  pageIndex = 1,
  pageSize = 4,
): Promise<PaginatedResult<RoomListing>> {
  const response = await apiClient.get<unknown>(
    "/api/phong-thue/phan-trang-tim-kiem",
    { params: { pageIndex, pageSize } },
  );
  const page = parsePaginatedResponse(
    response,
    pageIndex,
    pageSize,
    parseRoom,
  );
  const roomsWithRatings = await includeRoomRatings(page.items);

  return { ...page, items: roomsWithRatings };
}

export async function getRooms(
  pageIndex: number,
  pageSize: number,
  options: {
    keyword?: string;
    locationId?: number;
    minPrice?: number;
    maxPrice?: number;
    guests?: number;
  } = {},
): Promise<PaginatedResult<RoomListing>> {
  const hasLocalFilters =
    options.locationId !== undefined ||
    options.minPrice !== undefined ||
    options.maxPrice !== undefined ||
    options.guests !== undefined;
  if (hasLocalFilters) {
    const response = options.locationId
      ? await apiClient.get<unknown>(
          "/api/phong-thue/lay-phong-theo-vi-tri",
          { params: { maViTri: options.locationId } },
        )
      : await apiClient.get<unknown>("/api/phong-thue");
    const allRooms = parsePaginatedResponse(
      response,
      1,
      Number.MAX_SAFE_INTEGER,
      parseRoom,
    ).items;
    const normalizedKeyword = options.keyword?.toLocaleLowerCase("vi");
    const filteredRooms = allRooms.filter(
      (room) =>
        (!normalizedKeyword ||
          room.tenPhong.toLocaleLowerCase("vi").includes(normalizedKeyword)) &&
        (options.minPrice === undefined || room.giaTien >= options.minPrice) &&
        (options.maxPrice === undefined || room.giaTien <= options.maxPrice) &&
        (options.guests === undefined ||
          (room.khach !== undefined && room.khach >= options.guests)),
    );
    const start = (pageIndex - 1) * pageSize;
    const items = filteredRooms.slice(start, start + pageSize);

    return {
      items: await includeRoomRatings(items),
      pageIndex,
      pageSize,
      totalCount: filteredRooms.length,
      hasNextPage: start + items.length < filteredRooms.length,
    };
  }

  const response = await apiClient.get<unknown>(
    "/api/phong-thue/phan-trang-tim-kiem",
    {
      params: {
        pageIndex,
        pageSize,
        keyword: options.keyword || undefined,
      },
    },
  );
  const page = parsePaginatedResponse(
    response,
    pageIndex,
    pageSize,
    parseRoom,
  );
  return { ...page, items: await includeRoomRatings(page.items) };
}

async function includeRoomRatings(
  rooms: RoomListing[],
): Promise<RoomListing[]> {
  return Promise.all(
    rooms.map(async (room) => ({
      ...room,
      rating: await getRoomRating(room.id),
    })),
  );
}
