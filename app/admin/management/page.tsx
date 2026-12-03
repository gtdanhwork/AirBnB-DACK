import BookingManagerTab from "./_components/BookingManagerTab";
import LocationTab from "./_components/LocationTab";
import RoomManagerTab from "./_components/RoomManagerTab";
import styles from "./management.module.scss";

export default function AdminManagementPage() {
  return (
    <section className={styles.page}>
      <p className={styles.eyebrow}>Administration</p>
      <h1>Management</h1>
      <p>Manage the locations, rooms, and bookings on the platform.</p>
      <div className={styles.grid}>
        <LocationTab />
        <RoomManagerTab />
        <BookingManagerTab />
      </div>
    </section>
  );
}
