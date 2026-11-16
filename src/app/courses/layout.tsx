import { Button, Container, Logo } from "@/components";
import type { ReactNode } from "react";
import { messages } from "@/messages";
import styles from "./layout.module.css";

export default function CoursesLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.workspace}>
      <header className={styles.workspace__header}>
        <Logo />
        <nav
          className={styles.workspace__nav}
          aria-label={messages.navigation.ariaLabel}
        >
          <Button href="/sign-out" variant="secondary">
            {messages.navigation.signOut}
          </Button>
        </nav>
      </header>

      <main className={styles.workspace__main}>
        <Container>{children}</Container>
      </main>
    </div>
  );
}
