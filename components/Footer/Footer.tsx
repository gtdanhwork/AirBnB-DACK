import styles from "./Footer.module.scss";

const footerGroups = [
  {
    heading: "Support",
    links: [
      { href: "https://www.airbnb.com/help", label: "Help Center" },
      { href: "https://www.airbnb.com/aircover", label: "AirCover" },
      {
        href: "https://www.airbnb.com/help/article/2867",
        label: "Safety information",
      },
    ],
  },
  {
    heading: "Community",
    links: [
      {
        href: "https://www.airbnb.com/help/article/2573",
        label: "Accessibility",
      },
      { href: "https://www.airbnb.com/relief", label: "Disaster relief" },
      {
        href: "https://community.withairbnb.com/",
        label: "Community forum",
      },
    ],
  },
  {
    heading: "Hosting",
    links: [
      { href: "https://www.airbnb.com/host/homes", label: "Airbnb your home" },
      { href: "https://www.airbnb.com/resources", label: "Host resources" },
      {
        href: "https://community.withairbnb.com/",
        label: "Host community",
      },
    ],
  },
  {
    heading: "Airbnb",
    links: [
      { href: "https://news.airbnb.com/", label: "Newsroom" },
      { href: "https://www.airbnb.com/release", label: "New features" },
      { href: "https://careers.airbnb.com/", label: "Careers" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <nav aria-label="Footer navigation" className={styles.groups}>
          {footerGroups.map((group) => (
            <section className={styles.group} key={group.heading}>
              <h2>{group.heading}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className={styles.bottomRow}>
          <div className={styles.legal}>
            <span>© 2026 airbnb-dack</span>
            <a href="https://www.airbnb.com/help/article/2855">Privacy</a>
            <a href="https://www.airbnb.com/help/article/2908">Terms</a>
            <a href="https://www.airbnb.com/sitemap">Sitemap</a>
          </div>
          <span className={styles.locale}>English (US) · USD</span>
        </div>
      </div>
    </footer>
  );
}
