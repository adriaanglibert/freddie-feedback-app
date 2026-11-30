import { Suspense } from "react";
import { Button, Container, LoadingFallback, Logo } from "@/components";
import type { ReactNode } from "react";
import { connection } from "next/server";
import { messages } from "@/messages";
import { CANVAS_AUTH_MODES, getCanvasAuthMode } from "@/lib/auth/mode";
import { requireCanvasPrincipal } from "@/lib/auth/canvas";
import styles from "./layout.module.css";

export default function CoursesLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<LoadingFallback>{messages.courses.loading}</LoadingFallback>}
    >
      <AuthenticatedCoursesLayout>{children}</AuthenticatedCoursesLayout>
    </Suspense>
  );
}

async function AuthenticatedCoursesLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const mode = getCanvasAuthMode();
  await requireCanvasPrincipal();

  return (
    <div className={styles.workspace}>
      <header className={styles.workspace__header}>
        <Logo />
        <nav
          className={styles.workspace__nav}
          aria-label={messages.navigation.ariaLabel}
        >
          {mode === CANVAS_AUTH_MODES.OAUTH && (
            <form action="/sign-out" method="post">
              <Button type="submit" variant="secondary">
                {messages.navigation.signOut}
              </Button>
            </form>
          )}
        </nav>
      </header>

      <main className={styles.workspace__main}>
        <Container>{children}</Container>
      </main>
    </div>
  );
}
