"use client";

import Image from "next/image";
import { useActionState, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DataTable from "@/components/DataTable/DataTable";
import Pagination from "@/components/Pagination/Pagination";
import type { LocationRecord, PaginatedResult } from "@/types/dto";
import {
  createLocationAction,
  deleteLocationAction,
  updateLocationAction,
} from "../actions";
import type { LocationActionState } from "../location.types";
import styles from "./locations.module.scss";

const EMPTY_ACTION_STATE: LocationActionState = {};
const COLUMNS = ["Location", "City / province", "Country", "Image", "Actions"];

function ActionMessage({ state }: { state: LocationActionState }) {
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

function LocationModal({
  location,
  onClose,
}: {
  location?: LocationRecord;
  onClose: () => void;
}) {
  const router = useRouter();
  const action = location
    ? updateLocationAction.bind(null, location.id)
    : createLocationAction;
  const [state, formAction, isPending] = useActionState(
    action,
    EMPTY_ACTION_STATE,
  );

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <div
      className={styles.modalBackdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        aria-labelledby="location-modal-title"
        aria-modal="true"
        className={styles.modal}
        role="dialog"
      >
        <div className={styles.modalHeading}>
          <div>
            <p className={styles.eyebrow}>
              {location ? `Location #${location.id}` : "New destination"}
            </p>
            <h3 id="location-modal-title">
              {location ? "Edit location" : "Create location"}
            </h3>
          </div>
          <button
            aria-label="Close location form"
            className={styles.closeButton}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <form action={formAction} className={styles.locationForm}>
          <label>
            Location name
            <input
              defaultValue={location?.tenViTri ?? ""}
              maxLength={100}
              name="tenViTri"
              required
            />
          </label>
          <label>
            City or province
            <input
              defaultValue={location?.tinhThanh ?? ""}
              maxLength={100}
              name="tinhThanh"
              required
            />
          </label>
          <label>
            Country
            <input
              defaultValue={location?.quocGia ?? ""}
              maxLength={100}
              name="quocGia"
              required
            />
          </label>
          <label>
            Image URL <span className={styles.optional}>(optional)</span>
            <input
              autoComplete="url"
              defaultValue={location?.hinhAnh ?? ""}
              inputMode="url"
              maxLength={2048}
              name="hinhAnh"
              placeholder="https://example.com/location.jpg"
              type="text"
            />
          </label>
          <ActionMessage state={state} />
          <div className={styles.modalActions}>
            <button
              className={styles.secondaryButton}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className={styles.primaryButton}
              disabled={isPending}
              type="submit"
            >
              {isPending
                ? location
                  ? "Saving..."
                  : "Creating..."
                : location
                  ? "Save changes"
                  : "Create location"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function LocationRow({
  location,
  onEdit,
  onDeleted,
}: {
  location: LocationRecord;
  onEdit: (location: LocationRecord) => void;
  onDeleted: (message: string) => void;
}) {
  const router = useRouter();
  const action = deleteLocationAction.bind(null, location.id);
  const [state, formAction, isPending] = useActionState(
    action,
    EMPTY_ACTION_STATE,
  );

  useEffect(() => {
    if (state.success) {
      onDeleted(state.success);
      router.refresh();
    }
  }, [onDeleted, router, state.success]);

  return (
    <>
      <tr>
        <td>
          <span className={styles.locationName}>{location.tenViTri}</span>
          <span className={styles.locationId}>ID {location.id}</span>
        </td>
        <td>{location.tinhThanh || "—"}</td>
        <td>{location.quocGia || "—"}</td>
        <td>
          {location.hinhAnh ? (
            <Image
              alt={`${location.tenViTri} preview`}
              className={styles.thumbnail}
              height={44}
              src={location.hinhAnh}
              unoptimized
              width={64}
            />
          ) : (
            "—"
          )}
        </td>
        <td className={styles.rowActions}>
          <button
            className={styles.secondaryButton}
            onClick={() => onEdit(location)}
            type="button"
          >
            Edit
          </button>
          <form
            action={formAction}
            onSubmit={(event) => {
              if (!window.confirm(`Delete ${location.tenViTri}?`)) {
                event.preventDefault();
              }
            }}
          >
            <button
              className={styles.dangerButton}
              disabled={isPending}
              type="submit"
            >
              {isPending ? "Deleting..." : "Delete"}
            </button>
          </form>
        </td>
      </tr>
      {state.error && (
        <tr>
          <td colSpan={COLUMNS.length}>
            <ActionMessage state={state} />
          </td>
        </tr>
      )}
    </>
  );
}

export default function LocationManagement({
  initialPage,
  keyword,
}: {
  initialPage: PaginatedResult<LocationRecord>;
  keyword: string;
}) {
  const [modal, setModal] = useState<
    { mode: "create" } | { mode: "edit"; location: LocationRecord } | null
  >(null);
  const [notice, setNotice] = useState("");

  const handleDeleted = useCallback((message: string) => {
    setNotice(message);
  }, []);

  return (
    <section aria-labelledby="locations-title" className={styles.section}>
      <div className={styles.header}>
        <div>
          <h2 id="locations-title">Locations</h2>
          <p>Manage the destinations available to guests.</p>
        </div>
        <button
          className={styles.primaryButton}
          onClick={() => setModal({ mode: "create" })}
          type="button"
        >
          Add location
        </button>
      </div>

      <Pagination
        basePath="/admin/management"
        keyword={keyword}
        key={`${initialPage.pageIndex}:${initialPage.pageSize}:${keyword}`}
        page={initialPage}
      />
      {notice && <ActionMessage state={{ success: notice }} />}

      {initialPage.items.length ? (
        <DataTable
          columns={COLUMNS}
          customRows={initialPage.items.map((location) => (
            <LocationRow
              key={location.id}
              location={location}
              onDeleted={handleDeleted}
              onEdit={(selectedLocation) =>
                setModal({ mode: "edit", location: selectedLocation })
              }
            />
          ))}
        />
      ) : (
        <p className={styles.emptyState}>
          {keyword ? "No locations match your search." : "No locations found."}
        </p>
      )}

      {modal && (
        <LocationModal
          key={
            modal.mode === "edit" ? `edit-${modal.location.id}` : "create"
          }
          location={modal.mode === "edit" ? modal.location : undefined}
          onClose={() => setModal(null)}
        />
      )}
    </section>
  );
}
