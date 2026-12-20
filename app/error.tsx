"use client";

import { useEffect } from "react";
import Link from "next/link";
import styles from "./route-state.module.scss";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={styles.page}>
      <p className={styles.eyebrow}>Đã xảy ra lỗi</p>
      <h1 className={styles.title}>Không thể tải trang này</h1>
      <p className={styles.description} role="alert">
        Có sự cố khi xử lý yêu cầu. Bạn có thể thử lại hoặc quay về trang chủ.
      </p>
      <div className={styles.actions}>
        <button className={styles.button} onClick={retry} type="button">
          Thử lại
        </button>
        <Link className={`${styles.link} ${styles.linkSecondary}`} href="/">
          Về trang chủ
        </Link>
      </div>
      {error.digest && (
        <p className={styles.digest}>
          Mã lỗi: <code>{error.digest}</code>
        </p>
      )}
    </main>
  );
}
