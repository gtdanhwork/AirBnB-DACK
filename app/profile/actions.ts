"use server";

import {
  ApiError,
  getSession,
  updateUserPersonalInfo,
  uploadUserAvatar,
} from "@/services/api";
import type { UserPersonalInfo } from "@/types/dto";
import type {
  AvatarUploadState,
  ProfileFormState,
} from "./profile.types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_AVATAR_FILE_SIZE = 4 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getActionError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof TypeError) {
    return "Unable to connect to the profile service. Try again.";
  }

  throw error;
}

export async function updateProfileAction(
  previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const profile: UserPersonalInfo = {
    name: getField(formData, "name"),
    phone: getField(formData, "phone"),
    email: getField(formData, "email"),
  };

  if (profile.name.length < 2 || profile.name.length > 100) {
    return {
      profile,
      error: "Enter a name between 2 and 100 characters.",
    };
  }
  if (profile.email.length > 254 || !EMAIL_PATTERN.test(profile.email)) {
    return { profile, error: "Enter a valid email address." };
  }
  if (profile.phone.length < 8 || profile.phone.length > 20) {
    return {
      profile,
      error: "Enter a phone number between 8 and 20 characters.",
    };
  }

  const session = await getSession();
  if (!session) {
    return {
      profile: previousState.profile,
      error: "Your session has expired. Sign in again to update your profile.",
    };
  }
  if (!session.userId) {
    return {
      profile,
      error: "Your session is missing profile details. Sign in again.",
    };
  }

  try {
    await updateUserPersonalInfo(session.userId, profile);
  } catch (error) {
    return { profile, error: getActionError(error) };
  }

  return { profile, success: "Your personal information has been updated." };
}

export async function uploadProfileAvatarAction(
  previousState: AvatarUploadState,
  formData: FormData,
): Promise<AvatarUploadState> {
  const avatarUrl = previousState.avatarUrl;
  const file = formData.get("formFile");

  if (!(file instanceof File) || file.size === 0) {
    return {
      avatarUrl,
      error: "Choose an image file to upload.",
    };
  }
  if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
    return {
      avatarUrl,
      error: "Choose a JPEG, PNG, WebP, or GIF image.",
    };
  }
  if (file.size > MAX_AVATAR_FILE_SIZE) {
    return {
      avatarUrl,
      error: "Profile pictures must be 4 MB or smaller.",
    };
  }

  const session = await getSession();
  if (!session) {
    return {
      avatarUrl,
      error: "Your session has expired. Sign in again to update your picture.",
    };
  }
  if (!session.userId) {
    return {
      avatarUrl,
      error: "Your session is missing profile details. Sign in again.",
    };
  }

  try {
    const uploadedAvatarUrl = await uploadUserAvatar(file);
    return {
      avatarUrl: uploadedAvatarUrl,
      success: "Your profile picture has been updated.",
    };
  } catch (error) {
    return {
      avatarUrl,
      error: getActionError(error),
    };
  }
}
