import { Eyebrow, Link, RunningText, Title } from "@/components";
import { PiArrowLeft } from "react-icons/pi";
import { notFound } from "next/navigation";
import { formatMessage, messages } from "@/messages";
import { getMockCourse, mockCourses } from "../../../../mock-data";
import styles from "./page.module.css";

type AssignmentPageProps = {
  params: Promise<{ courseId: string; assignmentId: string }>;
};

export function generateStaticParams() {
  return mockCourses.flatMap((course) =>
    course.assignments.map((assignment) => ({
      courseId: course.id,
      assignmentId: assignment.id,
    })),
  );
}

export default async function AssignmentPage({ params }: AssignmentPageProps) {
  const { courseId, assignmentId } = await params;
  const course = getMockCourse(courseId);
  const assignment = course?.assignments.find(
    (item) => item.id === assignmentId,
  );

  if (!course || !assignment) {
    notFound();
  }

  return (
    <div className={styles.assignment}>
      <Link className={styles.assignment__back} href={`/courses/${course.id}`}>
        <PiArrowLeft aria-hidden="true" focusable="false" />
        {course.title}
      </Link>
      <div className={styles.assignment__heading}>
        <Eyebrow>{messages.assignment.eyebrow}</Eyebrow>
        <Title>{assignment.title}</Title>
        <RunningText className={styles.assignment__course}>
          {course.code} <span aria-hidden="true">/</span> {course.title}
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
          <dt>{messages.assignment.submissionLabel}</dt>
          <dd>
            {formatMessage(messages.assignment.exampleCount, {
              count: assignment.submissionCount,
            })}
          </dd>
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
