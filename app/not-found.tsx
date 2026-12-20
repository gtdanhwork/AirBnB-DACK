import Link from "next/link";
import styles from "./route-state.module.scss";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <p className={styles.eyebrow}>404</p>
      <h1 className={styles.title}>Không tìm thấy trang</h1>
      <p className={styles.description}>
        Đường dẫn có thể đã thay đổi hoặc nội dung này không còn tồn tại.
      </p>
      <div className={styles.actions}>
        <Link className={styles.link} href="/">
          Về trang chủ
        </Link>
        <Link className={`${styles.link} ${styles.linkSecondary}`} href="/rooms">
          Khám phá chỗ nghỉ
        </Link>
      </div>
    </main>
  );
}
