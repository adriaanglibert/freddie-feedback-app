import { connection } from "next/server";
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
  const freshness = await getCanvasOverviewCacheState();

  return (
    <div className={styles["courses-overview-layout__refresh-bar"]}>
      <p className={styles["courses-overview-layout__freshness"]}>
        {formatMessage(messages.courses.lastUpdated, {
          courses: formatLoadedAt(freshness.courses),
          assignments: formatLoadedAt(freshness.assignments),
        })}
      </p>
      <RefreshControl />
    </div>
  );
}
