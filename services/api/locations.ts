import "server-only";

import type {
  LocationRecord,
  PaginatedResult,
  ViTriViewModel,
} from "@/types/dto";
import { apiClient } from "./api-client";
import { parsePaginatedResponse } from "./pagination";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseLocation(value: unknown): LocationRecord {
  if (!isRecord(value) || typeof value.tenViTri !== "string") {
    throw new Error("The location service returned an invalid location record.");
  }

  const id = Number(value.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("The location service returned an invalid location ID.");
  }

  return {
    id,
    tenViTri: value.tenViTri,
    tinhThanh: typeof value.tinhThanh === "string" ? value.tinhThanh : "",
    quocGia: typeof value.quocGia === "string" ? value.quocGia : "",
    hinhAnh:
      typeof value.hinhAnh === "string" && value.hinhAnh.trim()
        ? value.hinhAnh.trim()
        : undefined,
  };
}

export async function getLocations(
  pageIndex: number,
  pageSize: number,
  keyword = "",
): Promise<PaginatedResult<LocationRecord>> {
  const response = await apiClient.get<unknown>(
    "/api/vi-tri/phan-trang-tim-kiem",
    {
      params: { pageIndex, pageSize, keyword: keyword || undefined },
    },
  );
  return parsePaginatedResponse(
    response,
    pageIndex,
    pageSize,
    parseLocation,
  );
}

export async function createLocation(
  location: ViTriViewModel,
): Promise<void> {
  await apiClient.post<unknown, ViTriViewModel>("/api/vi-tri", location);
}

export async function updateLocation(
  location: ViTriViewModel,
): Promise<void> {
  if (!location.id) {
    throw new Error("A location ID is required to update a location.");
  }

  await apiClient.put<unknown, ViTriViewModel>(
    `/api/vi-tri/${location.id}`,
    location,
  );
}

export async function deleteLocation(locationId: number): Promise<void> {
  await apiClient.delete<unknown>(`/api/vi-tri/${locationId}`);
}
