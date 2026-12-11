import Image from "next/image";
import Link from "next/link";
import type { BookingHistoryItem } from "@/types/dto";
import styles from "../profile.module.scss";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function BookingHistory({
  bookings,
  error,
}: {
  bookings?: BookingHistoryItem[];
  error?: string;
}) {
  return (
    <section aria-labelledby="booking-history-title" className={styles.bookingCard}>
      <div className={styles.sectionHeading}>
        <div>
          <h2 id="booking-history-title">Booked rooms</h2>
          <p>Your stays, with the most recent bookings first.</p>
        </div>
      </div>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : bookings?.length ? (
        <ul className={styles.bookingList}>
          {bookings.map((booking, index) => (
            <li
              className={styles.bookingItem}
              key={
                booking.bookingId ??
                `${booking.roomId}-${booking.arrivalDate}-${index}`
              }
            >
              <article className={styles.booking}>
                <div className={styles.bookingImage}>
                  {booking.roomImage ? (
                    <Image
                      alt=""
                      fill
                      sizes="(max-width: 500px) 100vw, 180px"
                      src={booking.roomImage}
                      unoptimized
                    />
                  ) : (
                    <span aria-hidden="true">Stay</span>
                  )}
                </div>
                <div className={styles.bookingDetails}>
                  <p className={styles.bookingEyebrow}>Room #{booking.roomId}</p>
                  <h3>{booking.roomName}</h3>
                  <p className={styles.bookingDates}>
                    <time dateTime={booking.arrivalDate}>
                      {dateFormatter.format(new Date(booking.arrivalDate))}
                    </time>
                    {" – "}
                    <time dateTime={booking.departureDate}>
                      {dateFormatter.format(new Date(booking.departureDate))}
                    </time>
                  </p>
                  {booking.guestCount && (
                    <p className={styles.bookingGuests}>
                      {booking.guestCount}{" "}
                      {booking.guestCount === 1 ? "guest" : "guests"}
                    </p>
                  )}
                  {booking.roomDetailsError && (
                    <p className={styles.bookingWarning} role="status">
                      Room details could not be loaded:{" "}
                      {booking.roomDetailsError}
                    </p>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyBookings}>
          <p>You haven&apos;t booked a room yet.</p>
          <Link href="/">Explore stays</Link>
        </div>
      )}
    </section>
  );
}
