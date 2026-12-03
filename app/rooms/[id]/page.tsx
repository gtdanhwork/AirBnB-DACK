import BookingBox from "./_components/BookingBox";
import styles from "./roomDetail.module.scss";

export default function RoomDetailPage() {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <p className={styles.eyebrow}>Entire home</p>
        <h1>Cozy stay, thoughtfully made</h1>
        <p className={styles.location}>Da Nang, Vietnam · 2 guests · 1 bedroom</p>
        <div aria-hidden="true" className={styles.imagePlaceholder} />
        <section className={styles.description}>
          <h2>About this place</h2>
          <p>
            Settle into a comfortable, well-appointed home close to local
            restaurants and the coast.
          </p>
        </section>
      </div>
      <BookingBox />
    </main>
  );
}
