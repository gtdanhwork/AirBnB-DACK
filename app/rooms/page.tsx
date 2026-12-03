import RoomCard from "../../components/RoomCard/RoomCard";
import styles from "./rooms.module.scss";

const rooms = [
  {
    id: "coastal-retreat",
    title: "Coastal retreat",
    location: "Da Nang, Vietnam",
    pricePerNight: 95,
  },
  {
    id: "city-apartment",
    title: "Bright city apartment",
    location: "Ho Chi Minh City, Vietnam",
    pricePerNight: 72,
  },
  {
    id: "garden-villa",
    title: "Quiet garden villa",
    location: "Hoi An, Vietnam",
    pricePerNight: 118,
  },
];

export default function RoomsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Find your next stay</p>
        <h1>Explore places to stay</h1>
        <p>Thoughtful homes for weekends away and longer adventures.</p>
      </header>
      <section aria-label="Available rooms" className={styles.grid}>
        {rooms.map((room) => (
          <RoomCard key={room.id} {...room} />
        ))}
      </section>
    </main>
  );
}
