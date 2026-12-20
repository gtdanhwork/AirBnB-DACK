import { Suspense } from "react";
import Link from "next/link";
import NavbarAccount from "./NavbarAccount";
import styles from "./Navbar.module.scss";

const categories = [
  { href: "/rooms", label: "Nơi ở" },
  { href: "/rooms?category=experiences", label: "Trải nghiệm" },
  { href: "/rooms?category=online-experiences", label: "Trải nghiệm trực tuyến" },
];

export default function Navbar() {
  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <Link aria-label="Trang chủ Airbnb" className={styles.brand} href="/">
          <svg
            aria-hidden="true"
            className={styles.brandIcon}
            fill="none"
            viewBox="0 0 32 32"
          >
            <path
              d="M16 4 5.7 25.2a2.1 2.1 0 0 0 3.1 2.6L16 22l7.2 5.8a2.1 2.1 0 0 0 3.1-2.6L16 4Z"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.4"
            />
            <path
              d="m11.2 14.1 4.8 7.8 4.8-7.8"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
            />
          </svg>
          <span>airbnb</span>
        </Link>

        <nav aria-label="Khám phá" className={styles.categories}>
          {categories.map((category, index) => (
            <Link
              aria-current={index === 0 ? "page" : undefined}
              className={index === 0 ? styles.activeCategory : undefined}
              href={category.href}
              key={category.label}
            >
              {category.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <Link className={styles.hostLink} href="/profile">
            Hồ sơ của bạn
          </Link>
          <span aria-label="Ngôn ngữ và khu vực: Tiếng Việt" className={styles.language}>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
          </span>
          <Suspense
            fallback={<div aria-hidden="true" className={styles.accountFallback} />}
          >
            <NavbarAccount />
          </Suspense>
        </div>
      </div>

      <div className={styles.searchRow}>
        <form action="/rooms" className={styles.searchBar} method="get">
          <label className={styles.destination}>
            <span>Địa điểm</span>
            <input
              autoComplete="off"
              name="location"
              placeholder="Bạn sắp đi đâu?"
              type="search"
            />
          </label>
          <label className={styles.dateField}>
            <span>Nhận phòng</span>
            <input aria-label="Ngày nhận phòng" name="checkIn" type="date" />
          </label>
          <label className={styles.dateField}>
            <span>Trả phòng</span>
            <input aria-label="Ngày trả phòng" name="checkOut" type="date" />
          </label>
          <label className={styles.guests}>
            <span>Khách</span>
            <select aria-label="Số lượng khách" defaultValue="1" name="guests">
              <option value="1">1 khách</option>
              <option value="2">2 khách</option>
              <option value="3">3 khách</option>
              <option value="4">4 khách</option>
              <option value="5">5+ khách</option>
            </select>
          </label>
          <button aria-label="Tìm chỗ nghỉ" className={styles.searchButton}>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4 4" />
            </svg>
          </button>
        </form>
      </div>
    </header>
  );
}
