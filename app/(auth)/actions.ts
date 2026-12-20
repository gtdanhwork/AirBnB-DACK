"use server";

import { redirect } from "next/navigation";
import type { DangNhapView, ThongTinNguoiDung } from "@/types/dto";
import { ApiError, apiClient, logout, persistToken } from "@/services/api";
import type { AuthActionState } from "./auth.types";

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

function getApiErrorState(error: unknown): AuthActionState {
  if (error instanceof ApiError) {
    return { error: error.message };
  }
  if (error instanceof TypeError) {
    return { error: "Unable to connect to the authentication service. Try again." };
  }

  throw error;
}

function getSafeReturnPath(value: string): string | null {
  const match = /^\/rooms\/([1-9]\d*)$/.exec(value);
  if (!match || !Number.isSafeInteger(Number(match[1]))) {
    return null;
  }

  return `/rooms/${Number(match[1])}`;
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
    return getApiErrorState(error);
  }

  return { success: "Your account is ready. Sign in to continue." };
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = getField(formData, "email");
  const password = getField(formData, "password", false);
  const returnTo = getField(formData, "returnTo");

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
    return getApiErrorState(error);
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
  redirect(getSafeReturnPath(returnTo) ?? "/");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/");
}
