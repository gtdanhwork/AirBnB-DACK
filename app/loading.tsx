import styles from "./loading.module.scss";

export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Đang tải trang"
      className={styles.page}
    >
      <p className={styles.status} role="status">
        Đang tải nội dung...
      </p>
      <div aria-hidden="true" className={styles.skeleton}>
        <div className={`${styles.block} ${styles.heading}`} />
        <div className={`${styles.block} ${styles.hero}`} />
        <div className={styles.content}>
          <section className={styles.main}>
            <div className={`${styles.block} ${styles.line}`} />
            <div className={`${styles.block} ${styles.lineShort}`} />
            <div className={styles.cards}>
              <div className={`${styles.block} ${styles.card}`} />
              <div className={`${styles.block} ${styles.card}`} />
              <div className={`${styles.block} ${styles.card}`} />
            </div>
          </section>
          <aside className={`${styles.block} ${styles.aside}`} />
        </div>
      </div>
    </main>
  );
}
