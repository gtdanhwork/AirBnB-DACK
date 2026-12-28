"use server";

import { revalidatePath } from "next/cache";
import {
  ApiError,
  createLocation,
  deleteLocation,
  updateLocation,
} from "@/services/api";
import type { ViTriViewModel } from "@/types/dto";
import { getAdminAccess } from "../users/admin-access";
import type { LocationActionState } from "./location.types";

function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getAccessError(reason: "unauthenticated" | "missing-user" | "forbidden") {
  switch (reason) {
    case "unauthenticated":
      return "Sign in with an administrator account to manage locations.";
    case "missing-user":
      return "Your session is missing account details. Sign in again.";
    case "forbidden":
      return "You do not have permission to manage locations.";
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof TypeError) {
    return "Unable to connect to the location service. Try again.";
  }

  throw error;
}

function validateImageUrl(value: string): boolean {
  if (!value) {
    return true;
  }
  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function readLocation(formData: FormData): ViTriViewModel {
  return {
    tenViTri: getField(formData, "tenViTri"),
    tinhThanh: getField(formData, "tinhThanh"),
    quocGia: getField(formData, "quocGia"),
    hinhAnh: getField(formData, "hinhAnh") || undefined,
  };
}

function validateLocation(location: ViTriViewModel): string | undefined {
  if (!location.tenViTri || location.tenViTri.length > 100) {
    return "Enter a location name with no more than 100 characters.";
  }
  if (!location.tinhThanh || location.tinhThanh.length > 100) {
    return "Enter a city or province with no more than 100 characters.";
  }
  if (!location.quocGia || location.quocGia.length > 100) {
    return "Enter a country with no more than 100 characters.";
  }
  if (location.hinhAnh && !validateImageUrl(location.hinhAnh)) {
    return "Enter an image URL beginning with http://, https://, or /.";
  }

  return undefined;
}

export async function createLocationAction(
  _previousState: LocationActionState,
  formData: FormData,
): Promise<LocationActionState> {
  const location = readLocation(formData);
  const validationError = validateLocation(location);
  if (validationError) {
    return { error: validationError };
  }

  try {
    const access = await getAdminAccess();
    if (!access.authorized) {
      return { error: getAccessError(access.reason) };
    }

    await createLocation(location);
    revalidatePath("/admin/management");
    return { success: "Location created." };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}

export async function updateLocationAction(
  locationId: number,
  _previousState: LocationActionState,
  formData: FormData,
): Promise<LocationActionState> {
  if (!Number.isSafeInteger(locationId) || locationId < 1) {
    return { error: "Choose a valid location." };
  }

  const location = { ...readLocation(formData), id: locationId };
  const validationError = validateLocation(location);
  if (validationError) {
    return { error: validationError };
  }

  try {
    const access = await getAdminAccess();
    if (!access.authorized) {
      return { error: getAccessError(access.reason) };
    }

    await updateLocation(location);
    revalidatePath("/admin/management");
    return { success: "Location updated." };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}

export async function deleteLocationAction(
  locationId: number,
  _previousState: LocationActionState,
  _formData: FormData,
): Promise<LocationActionState> {
  if (!Number.isSafeInteger(locationId) || locationId < 1) {
    return { error: "Choose a valid location." };
  }

  try {
    const access = await getAdminAccess();
    if (!access.authorized) {
      return { error: getAccessError(access.reason) };
    }

    await deleteLocation(locationId);
    revalidatePath("/admin/management");
    return { success: "Location deleted." };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}
