import styles from "./Footer.module.scss";

const footerGroups = [
  {
    heading: "Hỗ trợ",
    links: [
      { href: "https://www.airbnb.com/help", label: "Trung tâm trợ giúp" },
      { href: "https://www.airbnb.com/aircover", label: "AirCover" },
      {
        href: "https://www.airbnb.com/help/article/2867",
        label: "Thông tin an toàn",
      },
    ],
  },
  {
    heading: "Cộng đồng",
    links: [
      {
        href: "https://www.airbnb.com/help/article/2573",
        label: "Khả năng tiếp cận",
      },
      { href: "https://www.airbnb.com/relief", label: "Hỗ trợ thiên tai" },
      {
        href: "https://community.withairbnb.com/",
        label: "Diễn đàn cộng đồng",
      },
    ],
  },
  {
    heading: "Đón tiếp khách",
    links: [
      { href: "https://www.airbnb.com/host/homes", label: "Cho thuê nhà trên Airbnb" },
      { href: "https://www.airbnb.com/resources", label: "Tài nguyên dành cho Host" },
      {
        href: "https://community.withairbnb.com/",
        label: "Cộng đồng Host",
      },
    ],
  },
  {
    heading: "Airbnb",
    links: [
      { href: "https://news.airbnb.com/", label: "Tin tức" },
      { href: "https://www.airbnb.com/release", label: "Tính năng mới" },
      { href: "https://careers.airbnb.com/", label: "Cơ hội nghề nghiệp" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <nav aria-label="Điều hướng chân trang" className={styles.groups}>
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
            <a href="https://www.airbnb.com/help/article/2855">Quyền riêng tư</a>
            <a href="https://www.airbnb.com/help/article/2908">Điều khoản</a>
            <a href="https://www.airbnb.com/sitemap">Sơ đồ trang web</a>
          </div>
          <span className={styles.locale}>Tiếng Việt (VN) · USD</span>
        </div>
      </div>
    </footer>
  );
}
