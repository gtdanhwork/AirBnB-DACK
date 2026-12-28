"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/DataTable/DataTable";
import Pagination from "@/components/Pagination/Pagination";
import type { AdminUser, PaginatedResult } from "@/types/dto";
import {
  createAdminUserAction,
  deleteAdminUserAction,
  updateAdminUserAction,
} from "../actions";
import type { UserActionState } from "../user-management.types";
import styles from "../users.module.scss";

const EMPTY_ACTION_STATE: UserActionState = {};
const TABLE_COLUMNS = ["Name", "Email", "Phone", "Birthday", "Role", "Actions"];

function Feedback({ state }: { state: UserActionState }) {
  if (state.error) {
    return (
      <p className={styles.error} role="alert">
        {state.error}
      </p>
    );
  }
  if (state.success) {
    return (
      <p className={styles.success} role="status">
        {state.success}
      </p>
    );
  }
  return null;
}

function CreateUserForm() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    createAdminUserAction,
    EMPTY_ACTION_STATE,
  );
  const formElement = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formElement.current?.reset();
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <section className={styles.createSection}>
      <div className={styles.toolbar}>
        <div>
          <h2>User accounts</h2>
          <p>Create an account or update existing access details.</p>
        </div>
        <button
          aria-expanded={isOpen}
          className={styles.primaryButton}
          onClick={() => setIsOpen((open) => !open)}
          type="button"
        >
          {isOpen ? "Close form" : "Add user"}
        </button>
      </div>

      {isOpen && (
        <form
          action={formAction}
          className={styles.createForm}
          ref={formElement}
        >
          <label>
            Full name
            <input autoComplete="name" maxLength={100} minLength={2} name="name" required />
          </label>
          <label>
            Email
            <input autoComplete="email" maxLength={254} name="email" required type="email" />
          </label>
          <label>
            Phone
            <input autoComplete="tel" maxLength={20} minLength={8} name="phone" required />
          </label>
          <label>
            Password
            <input
              autoComplete="new-password"
              maxLength={128}
              minLength={6}
              name="password"
              required
              type="password"
            />
          </label>
          <label>
            Birthday
            <input autoComplete="bday" name="birthday" type="date" />
          </label>
          <label>
            Role
            <select defaultValue="USER" name="role">
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </label>
          <Feedback state={state} />
          <button className={styles.primaryButton} disabled={isPending} type="submit">
            {isPending ? "Creating..." : "Create account"}
          </button>
        </form>
      )}
    </section>
  );
}

function UserRow({
  user,
  currentUserId,
}: {
  user: AdminUser;
  currentUserId: number;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const updateAction = updateAdminUserAction.bind(null, user.id);
  const deleteAction = deleteAdminUserAction.bind(null, user.id);
  const [updateState, updateFormAction, isUpdating] = useActionState(
    updateAction,
    EMPTY_ACTION_STATE,
  );
  const [deleteState, deleteFormAction, isDeleting] = useActionState(
    deleteAction,
    EMPTY_ACTION_STATE,
  );
  const router = useRouter();

  useEffect(() => {
    if (updateState.success || deleteState.success) {
      router.refresh();
    }
  }, [deleteState.success, router, updateState.success]);

  if (isEditing) {
    return (
      <>
        <tr>
          <td>
            <input
              aria-label={`Name for ${user.email}`}
              defaultValue={user.name}
              maxLength={100}
              minLength={2}
              name="name"
              required
              form={`edit-user-${user.id}`}
            />
          </td>
          <td>
            <input
              aria-label={`Email for ${user.email}`}
              defaultValue={user.email}
              maxLength={254}
              name="email"
              required
              type="email"
              form={`edit-user-${user.id}`}
            />
          </td>
          <td>
            <input
              aria-label={`Phone for ${user.email}`}
              defaultValue={user.phone}
              maxLength={20}
              minLength={8}
              name="phone"
              required
              form={`edit-user-${user.id}`}
            />
          </td>
          <td>
            <input
              aria-label={`Birthday for ${user.email}`}
              defaultValue={user.birthday.slice(0, 10)}
              name="birthday"
              type="date"
              form={`edit-user-${user.id}`}
            />
            <input
              name="gender"
              type="hidden"
              value={user.gender === undefined ? "" : String(user.gender)}
              form={`edit-user-${user.id}`}
            />
          </td>
          <td>
            <select
              aria-label={`Role for ${user.email}`}
              defaultValue={user.role}
              name="role"
              form={`edit-user-${user.id}`}
            >
              {!["ADMIN", "USER"].includes(user.role.toLocaleUpperCase()) && (
                <option value={user.role}>{user.role}</option>
              )}
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </td>
          <td className={styles.actionsCell}>
            <form
              action={updateFormAction}
              id={`edit-user-${user.id}`}
              onSubmit={() => setIsEditing(false)}
            >
              <button className={styles.primaryButton} disabled={isUpdating} type="submit">
                {isUpdating ? "Saving..." : "Save"}
              </button>
            </form>
            <button
              className={styles.secondaryButton}
              onClick={() => setIsEditing(false)}
              type="button"
            >
              Cancel
            </button>
          </td>
        </tr>
        {(updateState.error || deleteState.error) && (
          <tr>
            <td colSpan={TABLE_COLUMNS.length}>
              <Feedback state={updateState.error ? updateState : deleteState} />
            </td>
          </tr>
        )}
      </>
    );
  }

  return (
    <>
      <tr>
        <td>
          <span className={styles.userName}>{user.name}</span>
          <span className={styles.userId}>ID {user.id}</span>
        </td>
        <td>{user.email}</td>
        <td>{user.phone || "—"}</td>
        <td>{user.birthday ? user.birthday.slice(0, 10) : "—"}</td>
        <td>
          <span className={styles.roleBadge}>{user.role}</span>
        </td>
        <td className={styles.actionsCell}>
          <button
            className={styles.secondaryButton}
            onClick={() => setIsEditing(true)}
            type="button"
          >
            Edit
          </button>
          {user.id !== currentUserId && (
            <form
              action={deleteFormAction}
              onSubmit={(event) => {
                if (!window.confirm(`Delete ${user.name}'s account?`)) {
                  event.preventDefault();
                }
              }}
            >
              <button className={styles.dangerButton} disabled={isDeleting} type="submit">
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </form>
          )}
        </td>
      </tr>
      {(updateState.error || deleteState.error || updateState.success || deleteState.success) && (
        <tr>
          <td colSpan={TABLE_COLUMNS.length}>
            <Feedback
              state={
                deleteState.error || deleteState.success
                  ? deleteState
                  : updateState
              }
            />
          </td>
        </tr>
      )}
    </>
  );
}

export default function UserManagement({
  initialPage,
  currentUserId,
  keyword,
}: {
  initialPage: PaginatedResult<AdminUser>;
  currentUserId: number;
  keyword: string;
}) {
  return (
    <div className={styles.management}>
      <CreateUserForm />
      <section aria-label="User directory" className={styles.directory}>
        <Pagination
          basePath="/admin/users"
          keyword={keyword}
          key={`${initialPage.pageIndex}:${initialPage.pageSize}:${keyword}`}
          page={initialPage}
        />
        {initialPage.items.length ? (
          <DataTable
            columns={TABLE_COLUMNS}
            customRows={initialPage.items.map((user) => (
              <UserRow currentUserId={currentUserId} key={user.id} user={user} />
            ))}
          />
        ) : (
          <p className={styles.emptyState}>
            {keyword ? "No accounts match your search." : "No user accounts found."}
          </p>
        )}
      </section>
    </div>
  );
}
