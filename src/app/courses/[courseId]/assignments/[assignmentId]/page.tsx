import { Suspense } from "react";
import {
  Eyebrow,
  Link,
  LoadingFallback,
  RunningText,
  Title,
} from "@/components";
import { PiArrowLeft } from "react-icons/pi";
import { notFound } from "next/navigation";
import { messages } from "@/messages";
import { getAllCourseAssignments, getTeacherCourse } from "@/lib/canvas/server";
import { formatDate } from "@/utils/date";
import styles from "./page.module.css";

type AssignmentPageProps = {
  params: Promise<{ courseId: string; assignmentId: string }>;
};

export default function AssignmentPage({ params }: AssignmentPageProps) {
  return (
    <Suspense
      fallback={
        <LoadingFallback>{messages.assignment.loading}</LoadingFallback>
      }
    >
      <AssignmentPageContent params={params} />
    </Suspense>
  );
}

async function AssignmentPageContent({ params }: AssignmentPageProps) {
  const { courseId: courseIdParam, assignmentId: assignmentIdParam } =
    await params;
  const courseId = Number(courseIdParam);
  const assignmentId = Number(assignmentIdParam);

  if (
    !Number.isSafeInteger(courseId) ||
    courseId < 1 ||
    !Number.isSafeInteger(assignmentId) ||
    assignmentId < 1
  ) {
    notFound();
  }

  const course = await getTeacherCourse(courseId);

  if (!course) {
    notFound();
  }

  const assignments = await getAllCourseAssignments(course.id);
  const assignment = assignments.find((item) => item.id === assignmentId);

  if (!assignment) {
    notFound();
  }

  return (
    <div className={styles.assignment}>
      <Link className={styles.assignment__back} href={`/courses/${course.id}`}>
        <PiArrowLeft aria-hidden="true" focusable="false" />
        {course.name}
      </Link>
      <div className={styles.assignment__heading}>
        <Eyebrow>{messages.assignment.eyebrow}</Eyebrow>
        <Title>{assignment.name}</Title>
        <RunningText className={styles.assignment__course}>
          {course.course_code} <span aria-hidden="true">/</span> {course.name}
        </RunningText>
      </div>

      <section className={styles.assignment__notice} aria-labelledby="status">
        <span className={styles["assignment__status-mark"]} aria-hidden="true">
          01
        </span>
        <div>
          <Title level={2} id="status">
            {messages.assignment.statusHeading}
          </Title>
          <RunningText>{messages.assignment.statusDescription}</RunningText>
        </div>
      </section>

      <dl className={styles.assignment__details}>
        <div className={styles.assignment__detail}>
          <dt>{messages.assignment.dueDateLabel}</dt>
          <dd>
            {assignment.due_at
              ? formatDate(assignment.due_at, {
                  dateStyle: "medium",
                })
              : messages.assignment.noDueDate}
          </dd>
        </div>
        <div className={styles.assignment__detail}>
          <dt>{messages.assignment.pointsLabel}</dt>
          <dd>{assignment.points_possible ?? messages.assignment.noPoints}</dd>
        </div>
        <div className={styles.assignment__detail}>
          <dt>{messages.assignment.sourceLabel}</dt>
          <dd>{messages.assignment.sourceValue}</dd>
        </div>
        <div className={styles.assignment__detail}>
          <dt>{messages.assignment.retentionLabel}</dt>
          <dd>{messages.assignment.retentionValue}</dd>
        </div>
      </dl>
    </div>
  );
}
