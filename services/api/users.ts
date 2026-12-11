import "server-only";

import type { CapNhatNguoiDung, UserPersonalInfo } from "@/types/dto";
import { apiClient } from "./api-client";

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
