import Link from "next/link";
import RoomImage from "@/components/RoomImage/RoomImage";
import styles from "./RoomCard.module.scss";

type RoomCardProps = {
  id: string | number;
  title: string;
  location?: string;
  pricePerNight: number;
  imageUrl?: string;
  rating?: number;
};

export default function RoomCard({
  id,
  title,
  location,
  pricePerNight,
  imageUrl,
  rating,
}: RoomCardProps) {
  const formattedPrice = new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(pricePerNight);
  const ratingLabel = rating === undefined ? "Mới" : rating.toFixed(1);

  return (
    <article className={styles.card}>
      <Link
        aria-label={title}
        className={styles.image}
        href={`/rooms/${id}`}
      >
        <RoomImage
          alt=""
          imageUrl={imageUrl}
          sizes="(max-width: 640px) 90vw, (max-width: 900px) 45vw, 25vw"
        />
        <span
          aria-label={
            rating === undefined
              ? "Chưa có đánh giá"
              : `Đánh giá ${rating.toFixed(1)} trên 5`
          }
          className={styles.ratingBadge}
          role="img"
        >
          <svg aria-hidden="true" fill="currentColor" viewBox="0 0 20 20">
            <path d="m10 1.8 2.45 4.97 5.48.8-3.96 3.86.94 5.46L10 14.31l-4.91 2.58.94-5.46-3.96-3.86 5.48-.8L10 1.8Z" />
          </svg>
          {ratingLabel}
        </span>
      </Link>
      <div className={styles.details}>
        <div>
          <h2 className={styles.title}>
            <Link href={`/rooms/${id}`}>{title}</Link>
          </h2>
          {location && <p className={styles.location}>{location}</p>}
        </div>
        <p className={styles.price}>
          <strong>{formattedPrice}</strong> / đêm
        </p>
      </div>
    </article>
  );
}
