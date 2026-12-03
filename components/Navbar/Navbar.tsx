import Link from "next/link";
import styles from "./Navbar.module.scss";

const links = [
  { href: "/", label: "Home" },
  { href: "/rooms", label: "Explore stays" },
  { href: "/profile", label: "Profile" },
];

export default function Navbar() {
  return (
    <header className={styles.header}>
      <Link className={styles.brand} href="/">
        airbnb-dack
      </Link>
      <nav aria-label="Main navigation" className={styles.navigation}>
        {links.map((link) => (
          <Link href={link.href} key={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
