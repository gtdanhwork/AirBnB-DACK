import "server-only";

import { getSession, getUserRole } from "@/services/api";

export type AdminAccess =
  | { authorized: true; userId: number }
  | {
      authorized: false;
      reason: "unauthenticated" | "missing-user" | "forbidden";
    };

export async function getAdminAccess(): Promise<AdminAccess> {
  const session = await getSession();
  if (!session) {
    return { authorized: false, reason: "unauthenticated" };
  }
  if (!session.userId) {
    return { authorized: false, reason: "missing-user" };
  }

  const role = await getUserRole(session.userId);
  if (role.toLocaleUpperCase() !== "ADMIN") {
    return { authorized: false, reason: "forbidden" };
  }

  return { authorized: true, userId: session.userId };
}
