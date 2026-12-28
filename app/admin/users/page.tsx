import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ApiError, getAdminUsers } from "@/services/api";
import type { AdminUser, PaginatedResult } from "@/types/dto";
import { parseAdminPagination, type AdminSearchParams } from "../pagination";
import { getAdminAccess, type AdminAccess } from "./admin-access";
import UserManagement from "./_components/UserManagement";
import styles from "./users.module.scss";

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: AdminSearchParams;
}) {
  return (
    <Suspense fallback={<div aria-hidden="true" className={styles.loading} />}>
      <AdminUsersContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminUsersContent({
  searchParams,
}: {
  searchParams: AdminSearchParams;
}) {
  const pagination = await parseAdminPagination(searchParams);
  let accessResult: { access: AdminAccess } | { error: string };
  try {
    accessResult = { access: await getAdminAccess() };
  } catch (error) {
    if (error instanceof ApiError) {
      accessResult = { error: error.message };
    } else if (error instanceof TypeError) {
      accessResult = {
        error: "Unable to connect to the account service. Try again.",
      };
    } else {
      throw error;
    }
  }

  if ("error" in accessResult) {
    return (
      <section className={styles.page}>
        <p className={styles.eyebrow}>Administration</p>
        <h1>Users</h1>
        <p className={styles.error} role="alert">
          {accessResult.error}
        </p>
      </section>
    );
  }

  const access = accessResult.access;
  if (!access.authorized && access.reason === "unauthenticated") {
    redirect("/login");
  }
  if (!access.authorized) {
    return (
      <section className={styles.page}>
        <p className={styles.eyebrow}>Administration</p>
        <h1>Users</h1>
        <p className={styles.error} role="alert">
          {access.reason === "missing-user"
            ? "Your session is missing account details. Sign in again."
            : "You do not have permission to manage user accounts."}
        </p>
      </section>
    );
  }

  let result:
    | { users: PaginatedResult<AdminUser> }
    | { error: string };
  try {
    result = {
      users: await getAdminUsers(
        pagination.pageIndex,
        pagination.pageSize,
        pagination.keyword,
      ),
    };
  } catch (error) {
    if (error instanceof ApiError) {
      result = { error: error.message };
    } else if (error instanceof TypeError) {
      result = { error: "Unable to connect to the user service. Try again." };
    } else {
      throw error;
    }
  }

  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>Administration</p>
      <h1>Users</h1>
      {"error" in result ? (
        <p className={styles.error} role="alert">
          {result.error}
        </p>
      ) : (
        <>
          <p>Search accounts and manage user access.</p>
          <UserManagement
            key={`${pagination.pageIndex}:${pagination.pageSize}:${pagination.keyword}`}
            initialPage={result.users}
            currentUserId={access.userId}
            keyword={pagination.keyword}
          />
        </>
      )}
    </section>
  );
}
