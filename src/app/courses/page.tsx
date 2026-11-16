import { Eyebrow, Link, Subtitle, Title } from "@/components";
import { PiArrowRight } from "react-icons/pi";
import { formatMessage, messages } from "@/messages";
import { mockCourses } from "../mock-data";
import styles from "./page.module.css";

export default function CoursesPage() {
  return (
    <div className={styles.courses}>
      <div className={styles.courses__heading}>
        <div>
          <Eyebrow>{messages.courses.eyebrow}</Eyebrow>
          <Title>{messages.courses.title}</Title>
        </div>
        <Subtitle className={styles.courses__intro}>
          {messages.courses.description}
        </Subtitle>
      </div>
      <ul className={styles.courses__list}>
        {mockCourses.map((course, index) => (
          <li className={styles.courses__item} key={course.id}>
            <Link
              className={styles.courses__link}
              href={`/courses/${course.id}`}
            >
              <span className={styles.courses__index}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={styles.courses__details}>
                <span className={styles.courses__code}>{course.code}</span>
                <span className={styles.courses__name}>{course.title}</span>
                <span className={styles.courses__meta}>
                  {formatMessage(messages.courses.assignmentCount, {
                    count: course.assignments.length,
                  })}
                </span>
              </span>
              <PiArrowRight
                className={styles.courses__arrow}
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
