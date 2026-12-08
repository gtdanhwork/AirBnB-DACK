import Link from "next/link";
import styles from "./Navbar.module.scss";

const categories = [
  { href: "/rooms", label: "Stays" },
  { href: "/rooms?category=experiences", label: "Experiences" },
  { href: "/rooms?category=online-experiences", label: "Online experiences" },
];

export default function Navbar() {
  return (
    <header className={styles.header}>
      <div className={styles.topRow}>
        <Link aria-label="airbnb home" className={styles.brand} href="/">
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

        <nav aria-label="Explore" className={styles.categories}>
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
            Your profile
          </Link>
          <span aria-label="Language and region: English" className={styles.language}>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
            </svg>
          </span>
          <Link
            aria-label="Open your account"
            className={styles.account}
            href="/login"
          >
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
          </Link>
        </div>
      </div>

      <div className={styles.searchRow}>
        <form action="/rooms" className={styles.searchBar} method="get">
          <label className={styles.destination}>
            <span>Where</span>
            <input
              autoComplete="off"
              name="location"
              placeholder="Search destinations"
              type="search"
            />
          </label>
          <label className={styles.dateField}>
            <span>Check in</span>
            <input aria-label="Check in" name="checkIn" type="date" />
          </label>
          <label className={styles.dateField}>
            <span>Check out</span>
            <input aria-label="Check out" name="checkOut" type="date" />
          </label>
          <label className={styles.guests}>
            <span>Who</span>
            <select aria-label="Guests" defaultValue="1" name="guests">
              <option value="1">1 guest</option>
              <option value="2">2 guests</option>
              <option value="3">3 guests</option>
              <option value="4">4 guests</option>
              <option value="5">5+ guests</option>
            </select>
          </label>
          <button aria-label="Search stays" className={styles.searchButton}>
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
