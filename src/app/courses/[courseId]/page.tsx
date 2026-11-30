import { Suspense } from "react";
import {
  Eyebrow,
  EmptyMessage,
  GoBack,
  Link,
  LoadingFallback,
  RunningText,
  Title,
} from "@/components";
import { PiArrowRight } from "react-icons/pi";
import { notFound } from "next/navigation";
import { formatMessage, messages } from "@/messages";
import { getAllCourseAssignments, getTeacherCourse } from "@/lib/canvas/server";
import { formatDate } from "@/utils/date";
import styles from "./page.module.css";

type CoursePageProps = {
  params: Promise<{ courseId: string }>;
};

export default function CoursePage({ params }: CoursePageProps) {
  return (
    <Suspense
      fallback={<LoadingFallback>{messages.course.loading}</LoadingFallback>}
    >
      <CoursePageContent params={params} />
    </Suspense>
  );
}

async function CoursePageContent({ params }: CoursePageProps) {
  const { courseId } = await params;
  const parsedCourseId = Number(courseId);

  if (!Number.isSafeInteger(parsedCourseId) || parsedCourseId < 1) {
    notFound();
  }

  const course = await getTeacherCourse(parsedCourseId);

  if (!course) {
    notFound();
  }

  const assignments = (await getAllCourseAssignments(course.id)).filter(
    (assignment) => assignment.published,
  );

  return (
    <div className={styles.course}>
      <GoBack href="/courses">{messages.course.back}</GoBack>

      <div className={styles.course__heading}>
        <Title>{course.name}</Title>

        <RunningText className={styles.course__description}>
          {messages.course.description}
        </RunningText>
      </div>

      <div className={styles["course__section-heading"]}>
        <Title level={2}>{messages.course.assignments}</Title>

        <span>
          {formatMessage(messages.course.assignmentCount, {
            count: assignments.length,
          })}
        </span>
      </div>
      {assignments.length > 0 ? (
        <ul className={styles.course__list}>
          {assignments.map((assignment, index) => (
            <li className={styles.course__item} key={assignment.id}>
              <Link
                className={styles.course__link}
                href={`/courses/${course.id}/assignments/${assignment.id}`}
              >
                <span className={styles.course__index}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className={styles.course__details}>
                  <span className={styles.course__name}>{assignment.name}</span>
                  <span className={styles.course__meta}>
                    {assignment.due_at
                      ? formatMessage(messages.course.dueAt, {
                          date: formatDate(assignment.due_at, {
                            dateStyle: "medium",
                          }),
                        })
                      : messages.course.noDueDate}
                  </span>
                </span>
                <PiArrowRight
                  className={styles.course__arrow}
                  aria-hidden="true"
                  focusable="false"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyMessage>{messages.course.noPublishedAssignments}</EmptyMessage>
      )}
    </div>
  );
}
