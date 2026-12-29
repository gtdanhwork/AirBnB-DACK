"use server";

import { redirect } from "next/navigation";
import type { DangNhapView, ThongTinNguoiDung } from "@/types/dto";
import {
  apiClient,
  getUserFacingApiError,
  logout,
  persistToken,
} from "@/services/api";
import type { AuthActionState, CurrentUser } from "./auth.types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

function getField(
  formData: FormData,
  name: string,
  trim = true,
): string {
  const value = formData.get(name);
  if (typeof value !== "string") {
    return "";
  }

  return trim ? value.trim() : value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getResponseRecords(response: unknown): Record<string, unknown>[] {
  if (!isRecord(response)) {
    return [];
  }

  const records = [response];
  for (const key of ["content", "data"]) {
    const nested = response[key];
    if (isRecord(nested)) {
      records.push(nested);
    }
  }

  for (const record of [...records]) {
    if (isRecord(record.user)) {
      records.push(record.user);
    }
  }

  return records;
}

function getJwtToken(response: unknown): string | null {
  for (const record of getResponseRecords(response)) {
    if (typeof record.token === "string" && record.token.trim()) {
      return record.token.trim();
    }
  }

  return null;
}

function getUserId(response: unknown): number | null {
  for (const record of getResponseRecords(response)) {
    const id = Number(record.id);
    if (Number.isSafeInteger(id) && id > 0) {
      return id;
    }
  }

  return null;
}

function getValidAvatar(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:"
      ? trimmed
      : undefined;
  } catch {
    return undefined;
  }
}

function getCurrentUser(
  response: unknown,
  userId: number,
  fallbackEmail: string,
): CurrentUser {
  const records = getResponseRecords(response);
  const userRecord = [...records].reverse().find(
    (record) =>
      typeof record.email === "string" || typeof record.name === "string",
  );

  const name =
    typeof userRecord?.name === "string" ? userRecord.name.trim() : "";
  const email =
    typeof userRecord?.email === "string" && userRecord.email.trim()
      ? userRecord.email.trim()
      : fallbackEmail;
  const avatar = getValidAvatar(userRecord?.avatar);
  const role =
    typeof userRecord?.role === "string" && userRecord.role.trim()
      ? userRecord.role.trim()
      : undefined;

  return {
    id: userId,
    name,
    email,
    ...(avatar ? { avatar } : {}),
    ...(role ? { role } : {}),
  };
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const name = getField(formData, "name");
  const email = getField(formData, "email");
  const phone = getField(formData, "phone");
  const password = getField(formData, "password", false);
  const confirmPassword = getField(formData, "confirmPassword", false);

  if (name.length < 2 || name.length > 100) {
    return { error: "Enter a name between 2 and 100 characters." };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (phone.length < 8 || phone.length > 20) {
    return { error: "Enter a phone number between 8 and 20 characters." };
  }
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 128) {
    return { error: "Your password must be between 6 and 128 characters." };
  }
  if (password !== confirmPassword) {
    return { error: "Your passwords do not match." };
  }

  const body: ThongTinNguoiDung = { name, email, phone, password };

  try {
    await apiClient.post<unknown, ThongTinNguoiDung>(
      "/api/auth/signup",
      body,
    );
  } catch (error) {
    return {
      error: getUserFacingApiError(error, {
        fallback: "Không thể tạo tài khoản lúc này. Vui lòng thử lại.",
        badRequest: "Không thể tạo tài khoản với thông tin này. Email có thể đã được sử dụng.",
      }),
    };
  }

  return { success: "Your account is ready. Sign in to continue." };
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getField(formData, "email");
  const password = getField(formData, "password", false);

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 128) {
    return { error: "Enter a password between 6 and 128 characters." };
  }

  const credentials: DangNhapView = { email, password };
  let response: unknown;

  try {
    response = await apiClient.post<unknown, DangNhapView>(
      "/api/auth/signin",
      credentials,
    );
  } catch (error) {
    return {
      error: getUserFacingApiError(error, {
        fallback: "Không thể đăng nhập lúc này. Vui lòng thử lại.",
        badRequest: "Email hoặc mật khẩu không đúng.",
        unauthorized: "Email hoặc mật khẩu không đúng.",
      }),
    };
  }

  const token = getJwtToken(response);
  if (!token) {
    return {
      error: "Sign-in succeeded, but the response did not include an authentication token.",
    };
  }

  const userId = getUserId(response);
  if (!userId) {
    return {
      error: "Sign-in succeeded, but the response did not include a user ID for your profile.",
    };
  }

  await persistToken(token, userId);
  return {
    success: "Signed in.",
    user: {
      ...getCurrentUser(response, userId, email),
      token,
    },
  };
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/");
}
