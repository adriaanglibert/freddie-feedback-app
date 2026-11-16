import { List, Pagination, SectionTitle, Title } from "@/components";
import type { CanvasCourse, TeacherCoursePage } from "@/lib/canvas/types";
import type { ListItem } from "@/components";
import { formatMessage, messages } from "@/messages";
import {
  PiArchive,
  PiArrowRight,
  PiBookOpenText,
  PiStarFill,
} from "react-icons/pi";
import styles from "./CoursesOverview.module.css";

type CoursesOverviewProps = {
  coursePage: TeacherCoursePage;
};

function groupByTerm(courses: CanvasCourse[]) {
  const groups = new Map<string, CanvasCourse[]>();

  for (const course of courses) {
    const termName = course.term?.name ?? messages.courses.unknownTerm;
    const termCourses = groups.get(termName) ?? [];
    termCourses.push(course);
    groups.set(termName, termCourses);
  }

  return [...groups.entries()];
}

function createCourseListItems(courses: CanvasCourse[]): ListItem[] {
  return courses.map((course) => ({
    key: course.id,
    href: `/courses/${course.id}`,
    label: course.course_code,
    title: course.name,
    trailing: <PiArrowRight aria-hidden="true" focusable="false" />,
  }));
}

export function CoursesOverview({ coursePage }: CoursesOverviewProps) {
  const favoriteCourseIds = new Set(coursePage.favoriteCourseIds);
  const archivedCourseIds = new Set(coursePage.archivedCourseIds);
  const favoriteCourses = coursePage.courses.filter((course) =>
    favoriteCourseIds.has(course.id),
  );

  const currentCourses = coursePage.courses.filter(
    (course) =>
      !favoriteCourseIds.has(course.id) && !archivedCourseIds.has(course.id),
  );

  const archivedCourses = coursePage.courses.filter(
    (course) =>
      !favoriteCourseIds.has(course.id) && archivedCourseIds.has(course.id),
  );

  const { page, pageCount } = coursePage.pagination;

  return (
    <div className={styles["courses-overview"]}>
      <section
        className={styles["courses-overview__section"]}
        aria-labelledby="teacher-courses-heading"
      >
        {favoriteCourses.length > 0 ? (
          <section aria-labelledby="favorite-courses-heading">
            <Title
              className={styles["courses-overview__subheading"]}
              level={3}
              id="favorite-courses-heading"
            >
              <SectionTitle icon={<PiStarFill />}>
                {messages.courses.favoriteCourses}
              </SectionTitle>
            </Title>
            <List items={createCourseListItems(favoriteCourses)} />
          </section>
        ) : null}

        {currentCourses.length > 0 ? (
          <section aria-labelledby="current-courses-heading">
            <Title
              className={styles["courses-overview__subheading"]}
              level={3}
              id="current-courses-heading"
            >
              <SectionTitle icon={<PiBookOpenText />}>
                {messages.courses.currentCourses}
              </SectionTitle>
            </Title>
            <List items={createCourseListItems(currentCourses)} />
          </section>
        ) : null}

        {groupByTerm(archivedCourses).map(([termName, termCourses]) => {
          const headingId = `archive-${
            termCourses[0].term?.id ??
            termName.toLowerCase().replace(/[^a-z0-9]+/g, "-")
          }`;

          return (
            <section
              className={styles["courses-overview__archive-group"]}
              aria-labelledby={headingId}
              key={termName}
            >
              <Title
                className={styles["courses-overview__subheading"]}
                level={3}
                id={headingId}
              >
                <SectionTitle icon={<PiArchive />}>{termName}</SectionTitle>
              </Title>
              <List items={createCourseListItems(termCourses)} />
            </section>
          );
        })}

        {coursePage.pagination.total === 0 ? (
          <p className={styles["courses-overview__empty"]}>
            {messages.courses.noCourses}
          </p>
        ) : null}

        <Pagination
          ariaLabel={messages.courses.paginationLabel}
          currentPage={page}
          currentPageLabel={formatMessage(messages.courses.pageStatus, {
            page,
            pageCount,
          })}
          hrefForPage={(nextPage) => `/courses?page=${nextPage}`}
          nextLabel={messages.courses.nextPage}
          pageCount={pageCount}
          previousLabel={messages.courses.previousPage}
        />
      </section>
    </div>
  );
}
