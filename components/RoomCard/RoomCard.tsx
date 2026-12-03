import Link from "next/link";
import styles from "./RoomCard.module.scss";

type RoomCardProps = {
  id: string;
  title: string;
  location: string;
  pricePerNight: number;
};

export default function RoomCard({
  id,
  title,
  location,
  pricePerNight,
}: RoomCardProps) {
  return (
    <article className={styles.card}>
      <div aria-hidden="true" className={styles.imagePlaceholder} />
      <div className={styles.details}>
        <div>
          <h2 className={styles.title}>
            <Link href={`/rooms/${id}`}>{title}</Link>
          </h2>
          <p className={styles.location}>{location}</p>
        </div>
        <p className={styles.price}>
          <strong>${pricePerNight}</strong> / night
        </p>
      </div>
    </article>
  );
}
