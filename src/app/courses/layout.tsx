import { Link } from "@/components";
import type { ReactNode } from "react";
import { messages } from "@/messages";
import styles from "./layout.module.css";

export default function CoursesLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.workspace}>
      <header className={styles.workspace__header}>
        <Link className={styles.workspace__brand} href="/courses">
          <span className={styles["workspace__brand-mark"]} aria-hidden="true">
            F
          </span>
          <span>{messages.app.name}</span>
        </Link>
        <nav
          className={styles.workspace__nav}
          aria-label={messages.navigation.ariaLabel}
        >
          <Link className={styles["workspace__nav-link"]} href="/courses">
            {messages.navigation.courses}
          </Link>
          <span className={styles.workspace__demo}>
            {messages.navigation.demo}
          </span>
        </nav>
      </header>
      <main className={styles.workspace__main}>{children}</main>
      <footer className={styles.workspace__footer}>
        {messages.navigation.footer}
      </footer>
    </div>
  );
}
