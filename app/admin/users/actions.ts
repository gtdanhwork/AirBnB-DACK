"use server";

import { revalidatePath } from "next/cache";
import {
  ApiError,
  createAdminUser,
  deleteAdminUser,
  updateAdminUser,
} from "@/services/api";
import type { AdminUser, CreateAdminUserInput } from "@/types/dto";
import { getAdminAccess } from "./admin-access";
import type { UserActionState } from "./user-management.types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function getField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function getRawField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof TypeError) {
    return "Unable to connect to the user service. Try again.";
  }

  throw error;
}

function getAccessError(reason: "unauthenticated" | "missing-user" | "forbidden") {
  switch (reason) {
    case "unauthenticated":
      return "Sign in with an administrator account to manage users.";
    case "missing-user":
      return "Your session is missing account details. Sign in again.";
    case "forbidden":
      return "You do not have permission to manage user accounts.";
  }
}

function readUserFields(formData: FormData) {
  return {
    name: getField(formData, "name"),
    email: getField(formData, "email"),
    phone: getField(formData, "phone"),
    role: getField(formData, "role").toUpperCase(),
    birthday: getField(formData, "birthday"),
  };
}

function validateUserFields(
  user: ReturnType<typeof readUserFields>,
): string | undefined {
  if (user.name.length < 2 || user.name.length > 100) {
    return "Enter a name between 2 and 100 characters.";
  }
  if (user.email.length > 254 || !EMAIL_PATTERN.test(user.email)) {
    return "Enter a valid email address.";
  }
  if (user.phone.length < 8 || user.phone.length > 20) {
    return "Enter a phone number between 8 and 20 characters.";
  }
  if (user.role.length < 2 || user.role.length > 50) {
    return "Enter a role between 2 and 50 characters.";
  }
  if (user.birthday && Number.isNaN(Date.parse(user.birthday))) {
    return "Enter a valid birthday.";
  }

  return undefined;
}

export async function createAdminUserAction(
  _previousState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const fields = readUserFields(formData);
  const password = getRawField(formData, "password");
  const validationError = validateUserFields(fields);
  if (validationError) {
    return { error: validationError };
  }
  if (password.length < 6 || password.length > 128) {
    return { error: "Enter a password between 6 and 128 characters." };
  }

  try {
    const access = await getAdminAccess();
    if (!access.authorized) {
      return { error: getAccessError(access.reason) };
    }

    const user: CreateAdminUserInput = {
      ...fields,
      password,
      birthday: fields.birthday || undefined,
    };
    await createAdminUser(user);
    revalidatePath("/admin/users");
    return { success: "User account created." };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}

export async function updateAdminUserAction(
  userId: number,
  _previousState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return { error: "Choose a valid user account." };
  }

  const fields = readUserFields(formData);
  const validationError = validateUserFields(fields);
  if (validationError) {
    return { error: validationError };
  }

  try {
    const access = await getAdminAccess();
    if (!access.authorized) {
      return { error: getAccessError(access.reason) };
    }

    if (
      userId === access.userId &&
      fields.role !== "ADMIN"
    ) {
      return { error: "You cannot remove your own administrator access." };
    }

    const genderValue = getField(formData, "gender");
    const user: AdminUser = {
      id: userId,
      ...fields,
      gender:
        genderValue === "true"
          ? true
          : genderValue === "false"
            ? false
            : undefined,
    };

    await updateAdminUser(user);
    revalidatePath("/admin/users");
    return { success: "User account updated." };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}

export async function deleteAdminUserAction(
  userId: number,
  _previousState: UserActionState,
  _formData: FormData,
): Promise<UserActionState> {
  if (!Number.isSafeInteger(userId) || userId < 1) {
    return { error: "Choose a valid user account." };
  }

  try {
    const access = await getAdminAccess();
    if (!access.authorized) {
      return { error: getAccessError(access.reason) };
    }
    if (userId === access.userId) {
      return { error: "You cannot delete your own administrator account." };
    }

    await deleteAdminUser(userId);
    revalidatePath("/admin/users");
    return { success: "User account deleted." };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }
}
