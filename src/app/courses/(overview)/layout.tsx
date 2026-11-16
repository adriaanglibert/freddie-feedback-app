import type { ReactNode } from "react";
import { Suspense } from "react";
import { Eyebrow, LoadingFallback, Subtitle, Title } from "@/components";
import { messages } from "@/messages";
import { RecentAssignments } from "./RecentAssignments";
import styles from "./layout.module.css";

export default function CoursesOverviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={styles["courses-overview-layout"]}>
      <header className={styles["courses-overview-layout__header"]}>
        <div>
          <Eyebrow>{messages.courses.eyebrow}</Eyebrow>
          <Title>{messages.courses.title}</Title>
        </div>
        <Subtitle className={styles["courses-overview-layout__intro"]}>
          {messages.courses.description}
        </Subtitle>
      </header>
      <div className={styles["courses-overview-layout__content"]}>
        <main className={styles["courses-overview-layout__courses"]}>
          {children}
        </main>
        <aside className={styles["courses-overview-layout__recent"]}>
          <Suspense
            fallback={
              <LoadingFallback>
                {messages.courses.loadingAssignments}
              </LoadingFallback>
            }
          >
            <RecentAssignments />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}
