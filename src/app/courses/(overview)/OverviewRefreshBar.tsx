import { connection } from "next/server";
import { RunningText, Title } from "@/components";
import { requireCanvasPrincipal } from "@/lib/auth/canvas";
import { formatMessage, messages } from "@/messages";
import { getCanvasOverviewCacheState } from "@/lib/canvas/server";
import { formatDate } from "@/utils/date";
import { RefreshControl } from "./RefreshControl";
import styles from "./layout.module.css";

function formatLoadedAt(value: string | null) {
  return value
    ? formatDate(value, { dateStyle: "medium", timeStyle: "short" })
    : messages.courses.notLoaded;
}

export async function OverviewRefreshBar() {
  await connection();
  const principal = await requireCanvasPrincipal();
  const freshness = await getCanvasOverviewCacheState({
    accessToken: principal.accessToken,
  });
  const firstName = principal.name.trim().split(/\s+/)[0] || principal.name;

  return (
    <>
      <div>
        <Title>
          {formatMessage(messages.courses.welcome, { name: firstName })}
        </Title>
        <RunningText className={styles["courses-overview-layout__intro"]}>
          {messages.courses.description}
        </RunningText>
      </div>

      <div className={styles["courses-overview-layout__refresh-bar"]}>
        <p className={styles["courses-overview-layout__freshness"]}>
          {formatMessage(messages.courses.lastUpdated, {
            courses: formatLoadedAt(freshness.courses),
            assignments: formatLoadedAt(freshness.assignments),
          })}
        </p>
        <RefreshControl />
      </div>
    </>
  );
}
