import type { ReactNode } from "react";
import Footer from "../components/Footer/Footer";
import Navbar from "../components/Navbar/Navbar";
import styles from "./template.module.scss";

export default function AppTemplate({ children }: { children: ReactNode }) {
  return (
    <div className={styles.template}>
      <Navbar />
      <div className={styles.content}>{children}</div>
      <Footer />
    </div>
  );
}
