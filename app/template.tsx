import { Suspense } from "react";
import type { ReactNode } from "react";
import Footer from "../components/Footer/Footer";
import Navbar from "../components/Navbar/Navbar";
import styles from "./template.module.scss";

export default function AppTemplate({ children }: { children: ReactNode }) {
  return (
    <div className={styles.template}>
      <Suspense fallback={<div className="h-[73px] border-b border-gray-200 bg-white" />}>
        <Navbar />
      </Suspense>
      <div className={styles.content}>{children}</div>
      <Footer />
    </div>
  );
}
