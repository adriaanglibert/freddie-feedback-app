"use client";

import { PiArrowClockwise } from "react-icons/pi";
import { Button, Notice } from "@/components";
import { messages } from "@/messages";
import { useOverviewRefresh } from "./OverviewRefreshProvider";
import styles from "./layout.module.css";

export function RefreshControl() {
  const { state, formAction, isPending } = useOverviewRefresh();

  return (
    <div className={styles["courses-overview-layout__refresh-control"]}>
      <form action={formAction}>
        <Button type="submit" variant="secondary" disabled={isPending}>
          <PiArrowClockwise
            className={
              isPending
                ? styles["courses-overview-layout__refresh-icon--spinning"]
                : undefined
            }
            aria-hidden="true"
            focusable="false"
          />
          {isPending ? messages.courses.refreshing : messages.courses.refresh}
        </Button>
      </form>

      {state.status === "success" && (
        <p
          className={styles["courses-overview-layout__refresh-result"]}
          role="status"
        >
          {messages.courses.refreshSuccess}
        </p>
      )}

      {state.status === "error" && (
        <Notice title={messages.courses.refreshErrorTitle}>
          {messages.courses.refreshErrorDescription}
        </Notice>
      )}
    </div>
  );
}
