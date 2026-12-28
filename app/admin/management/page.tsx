import { Suspense } from "react";
import BookingManagerTab from "./_components/BookingManagerTab";
import LocationTab from "./_components/LocationTab";
import RoomManagerTab from "./_components/RoomManagerTab";
import styles from "./management.module.scss";
import type { AdminSearchParams } from "../pagination";

export default function AdminManagementPage({
  searchParams,
}: {
  searchParams: AdminSearchParams;
}) {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>Administration</p>
      <h1>Management</h1>
      <p>Manage the locations, rooms, and bookings on the platform.</p>
      <div className={styles.grid}>
        <Suspense fallback={<div aria-hidden="true" className={styles.loading} />}>
          <LocationTab searchParams={searchParams} />
        </Suspense>
        <RoomManagerTab />
        <BookingManagerTab />
      </div>
    </section>
  );
}
