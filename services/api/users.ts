import "server-only";

import type {
  AdminUser,
  CapNhatNguoiDung,
  CreateAdminUserInput,
  PaginatedResult,
  ThongTinNguoiDung,
  UserPersonalInfo,
} from "@/types/dto";
import { apiClient } from "./api-client";
import { parsePaginatedResponse } from "./pagination";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateAvatarUrl(value: string): string {
  const avatarUrl = value.trim();
  if (avatarUrl.startsWith("/") && !avatarUrl.startsWith("//")) {
    return avatarUrl;
  }

  let url: URL;
  try {
    url = new URL(avatarUrl);
  } catch {
    throw new Error("The profile service returned an invalid avatar URL.");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("The profile service returned an invalid avatar URL.");
  }

  return avatarUrl;
}

function getUploadedAvatarUrl(response: unknown): string {
  let value = response;

  for (let depth = 0; depth < 4; depth += 1) {
    if (typeof value === "string" && value.trim()) {
      return validateAvatarUrl(value);
    }
    if (!isRecord(value)) {
      break;
    }

    for (const key of ["avatar", "avatarUrl", "url"]) {
      if (typeof value[key] === "string" && value[key].trim()) {
        return validateAvatarUrl(value[key]);
      }
    }

    if ("content" in value) {
      value = value.content;
    } else if ("data" in value) {
      value = value.data;
    } else {
      break;
    }
  }

  throw new Error("The profile service did not return an avatar URL.");
}

function unwrapUser(response: unknown): Record<string, unknown> {
  let value = response;

  for (let depth = 0; depth < 3; depth += 1) {
    if (!isRecord(value)) {
      break;
    }
    if (isRecord(value.user)) {
      value = value.user;
      continue;
    }
    if ("content" in value) {
      value = value.content;
      continue;
    }
    if ("data" in value) {
      value = value.data;
      continue;
    }
    break;
  }

  if (!isRecord(value)) {
    throw new Error("The profile service returned an invalid user record.");
  }

  return value;
}

function parseAdminUser(value: unknown): AdminUser {
  if (
    !isRecord(value) ||
    typeof value.name !== "string" ||
    typeof value.email !== "string"
  ) {
    throw new Error("The user service returned an invalid user record.");
  }

  const id = Number(value.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("The user service returned an invalid user ID.");
  }

  return {
    id,
    name: value.name,
    email: value.email,
    phone: typeof value.phone === "string" ? value.phone : "",
    role: typeof value.role === "string" && value.role.trim()
      ? value.role.trim()
      : "USER",
    birthday: typeof value.birthday === "string" ? value.birthday : "",
    gender: typeof value.gender === "boolean" ? value.gender : undefined,
  };
}

export async function getAdminUsers(
  pageIndex: number,
  pageSize: number,
  keyword = "",
): Promise<PaginatedResult<AdminUser>> {
  const response = await apiClient.get<unknown>(
    "/api/users/phan-trang-tim-kiem",
    {
      params: { pageIndex, pageSize, keyword: keyword || undefined },
    },
  );
  return parsePaginatedResponse(
    response,
    pageIndex,
    pageSize,
    parseAdminUser,
  );
}

export async function getUserRole(
  userId: number,
  sessionToken?: string,
): Promise<string> {
  const response = await apiClient.get<unknown>(`/api/users/${userId}`, {
    headers: sessionToken ? { token: sessionToken } : undefined,
  });
  const user = unwrapUser(response);
  return typeof user.role === "string" ? user.role.trim() : "";
}

export async function createAdminUser(
  user: CreateAdminUserInput,
): Promise<void> {
  await apiClient.post<unknown, ThongTinNguoiDung>(
    "/api/users",
    user,
  );
}

export async function updateAdminUser(
  user: AdminUser,
): Promise<void> {
  const update: CapNhatNguoiDung = {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    birthday: user.birthday,
    gender: user.gender,
    role: user.role,
  };

  await apiClient.put<unknown, CapNhatNguoiDung>(
    `/api/users/${user.id}`,
    update,
  );
}

export async function deleteAdminUser(userId: number): Promise<void> {
  await apiClient.delete<unknown>("/api/users", {
    params: { id: userId },
  });
}

export async function getUserPersonalInfo(
  userId: number,
): Promise<UserPersonalInfo> {
  const response = await apiClient.get<unknown>(`/api/users/${userId}`);
  const user = unwrapUser(response);

  if (typeof user.name !== "string" || typeof user.email !== "string") {
    throw new Error("The profile service returned incomplete user information.");
  }

  return {
    name: user.name,
    email: user.email,
    phone: typeof user.phone === "string" ? user.phone : "",
    avatar:
      typeof user.avatar === "string" && user.avatar.trim()
        ? validateAvatarUrl(user.avatar)
        : undefined,
  };
}

export async function updateUserPersonalInfo(
  userId: number,
  profile: UserPersonalInfo,
): Promise<void> {
  const update: CapNhatNguoiDung = {
    id: userId,
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
  };

  await apiClient.put<unknown, CapNhatNguoiDung>(
    `/api/users/${userId}`,
    update,
  );
}

export async function uploadUserAvatar(file: File): Promise<string> {
  const formData = new FormData();
  formData.set("formFile", file, file.name);

  const response = await apiClient.request<unknown>(
    "/api/users/upload-avatar",
    {
      method: "POST",
      body: formData,
    },
  );

  return getUploadedAvatarUrl(response);
}
