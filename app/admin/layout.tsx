import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./admin.module.scss";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <aside aria-label="Admin navigation" className={styles.sidebar}>
        <p className={styles.label}>Administration</p>
        <Link href="/admin/users">Users</Link>
        <Link href="/admin/management">Management</Link>
      </aside>
      <main className={styles.content}>{children}</main>
    </div>
  );
}
