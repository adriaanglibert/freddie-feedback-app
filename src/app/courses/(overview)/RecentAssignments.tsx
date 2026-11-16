import { List, SectionTitle, Title } from "@/components";
import type { ListItem } from "@/components";
import { getRecentTeacherAssignments } from "@/lib/canvas/server";
import { messages } from "@/messages";
import { formatDate } from "@/utils/date";
import { connection } from "next/server";
import { PiArrowRight, PiClockCounterClockwise } from "react-icons/pi";
import styles from "./RecentAssignments.module.css";

export async function RecentAssignments() {
  await connection();
  const recentAssignments = await getRecentTeacherAssignments({ limit: 8 });
  const items: ListItem[] = recentAssignments.map(({ assignment, course }) => {
    const updatedAt = assignment.updated_at ?? assignment.created_at;

    return {
      key: assignment.id,
      href: `/courses/${course.id}/assignments/${assignment.id}`,
      label: course.name,
      title: assignment.name,
      metadata: (
        <time dateTime={updatedAt}>
          {formatDate(updatedAt, { day: "numeric", month: "short" })}
        </time>
      ),
      trailing: <PiArrowRight aria-hidden="true" focusable="false" />,
    };
  });

  return (
    <section
      className={styles["recent-assignments"]}
      aria-labelledby="recent-assignments-heading"
    >
      <Title level={2} id="recent-assignments-heading">
        <SectionTitle icon={<PiClockCounterClockwise />}>
          {messages.courses.recentAssignments}
        </SectionTitle>
      </Title>
      {items.length > 0 ? (
        <List items={items} />
      ) : (
        <p className={styles["recent-assignments__empty"]}>
          {messages.courses.noRecentAssignments}
        </p>
      )}
    </section>
  );
}
