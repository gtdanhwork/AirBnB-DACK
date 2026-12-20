import Link from "next/link";
import { logoutAction } from "@/app/(auth)/actions";
import { getSession } from "@/services/api";
import styles from "./Navbar.module.scss";

export default async function NavbarAccount() {
  const session = await getSession();

  if (!session) {
    return (
      <div className={styles.authLinks}>
        <Link href="/login">Đăng nhập</Link>
        <Link href="/register">Đăng ký</Link>
      </div>
    );
  }

  return (
    <details className={styles.profileMenu}>
      <summary aria-label="Mở menu tài khoản" className={styles.account}>
        <svg
          aria-hidden="true"
          className={styles.menuIcon}
          fill="none"
          viewBox="0 0 20 20"
        >
          <path d="M3 5h14M3 10h14M3 15h14" />
        </svg>
        <svg
          aria-hidden="true"
          className={styles.avatarIcon}
          fill="none"
          viewBox="0 0 32 32"
        >
          <circle cx="16" cy="16" r="14" />
          <circle cx="16" cy="12" r="5" />
          <path d="M7.5 26a9 9 0 0 1 17 0" />
        </svg>
        <span className={styles.accountLabel}>Tài khoản</span>
      </summary>
      <div className={styles.profileDropdown}>
        <Link href="/profile">Hồ sơ cá nhân</Link>
        <form action={logoutAction}>
          <button type="submit">Đăng xuất</button>
        </form>
      </div>
    </details>
  );
}
