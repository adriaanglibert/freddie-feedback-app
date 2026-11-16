import { Eyebrow, Link, RunningText, Title } from "@/components";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";
import { notFound } from "next/navigation";
import { formatMessage, messages } from "@/messages";
import { getMockCourse, mockCourses } from "../../mock-data";
import styles from "./page.module.css";

type CoursePageProps = {
  params: Promise<{ courseId: string }>;
};

export function generateStaticParams() {
  return mockCourses.map((course) => ({ courseId: course.id }));
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseId } = await params;
  const course = getMockCourse(courseId);

  if (!course) {
    notFound();
  }

  return (
    <div className={styles.course}>
      <Link className={styles.course__back} href="/courses">
        <PiArrowLeft aria-hidden="true" focusable="false" />
        {messages.course.back}
      </Link>
      <div className={styles.course__heading}>
        <Eyebrow>{course.code}</Eyebrow>
        <Title>{course.title}</Title>
        <RunningText className={styles.course__description}>
          {messages.course.description}
        </RunningText>
      </div>
      <div className={styles["course__section-heading"]}>
        <Title level={2}>{messages.course.assignments}</Title>
        <span>
          {formatMessage(messages.course.exampleCount, {
            count: course.assignments.length,
          })}
        </span>
      </div>
      <ul className={styles.course__list}>
        {course.assignments.map((assignment, index) => (
          <li className={styles.course__item} key={assignment.id}>
            <Link
              className={styles.course__link}
              href={`/courses/${course.id}/assignments/${assignment.id}`}
            >
              <span className={styles.course__index}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={styles.course__details}>
                <span className={styles.course__name}>{assignment.title}</span>
                <span className={styles.course__meta}>
                  {formatMessage(messages.course.submissionCount, {
                    count: assignment.submissionCount,
                  })}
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
    </div>
  );
}
