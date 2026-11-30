import type { ReactNode } from "react";
import { Suspense } from "react";
import { LoadingFallback } from "@/components";
import { messages } from "@/messages";
import { OverviewRefreshBar } from "./OverviewRefreshBar";
import { OverviewRefreshProvider } from "./OverviewRefreshProvider";
import { RecentAssignments } from "./RecentAssignments";
import styles from "./layout.module.css";

export default function CoursesOverviewLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={styles["courses-overview-layout"]}>
      <OverviewRefreshProvider
        refreshBar={
          <header className={styles["courses-overview-layout__header"]}>
            <Suspense
              fallback={
                <p
                  className={styles["courses-overview-layout__freshness"]}
                  aria-live="polite"
                >
                  {messages.courses.loadingCacheStatus}
                </p>
              }
            >
              <OverviewRefreshBar />
            </Suspense>
          </header>
        }
      >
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
      </OverviewRefreshProvider>
    </div>
  );
}
