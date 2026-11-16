import { Button, Container, Link } from "@/components";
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
          <Button href="/courses">{messages.navigation.courses}</Button>
          <Button href="/sign-out">{messages.navigation.signOut}</Button>
        </nav>
      </header>
      <main className={styles.workspace__main}>
        <Container>{children}</Container>
      </main>
      <footer className={styles.workspace__footer}>
        {messages.navigation.footer}
      </footer>
    </div>
  );
}
