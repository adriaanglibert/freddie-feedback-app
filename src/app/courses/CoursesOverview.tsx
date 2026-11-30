import {
  EmptyMessage,
  List,
  Pagination,
  SectionTitle,
  Title,
} from "@/components";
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
  currentPage: number;
};

const ACADEMIC_YEAR_START_MONTH = 8;
const ACADEMIC_YEAR_RANGE_PATTERN =
  /\b((?:19|20)\d{2})\s*[-–/]\s*(\d{2}|(?:19|20)\d{2})\b/;

type AcademicYearGroup = {
  startYear: number | null;
  courses: CanvasCourse[];
};

function getAcademicYearStartFromText(value: string) {
  const yearRange = ACADEMIC_YEAR_RANGE_PATTERN.exec(value);

  if (!yearRange) {
    return null;
  }

  const startYear = Number(yearRange[1]);
  const abbreviatedEndYear = yearRange[2].length === 2;
  let endYear = Number(yearRange[2]);

  if (abbreviatedEndYear) {
    endYear += Math.floor(startYear / 100) * 100;

    if (endYear < startYear) {
      endYear += 100;
    }
  }

  return endYear === startYear + 1 ? startYear : null;
}

function getCourseAcademicYearStart(course: CanvasCourse) {
  const yearInTermName = course.term?.name
    ? getAcademicYearStartFromText(course.term.name)
    : null;

  if (yearInTermName !== null) {
    return yearInTermName;
  }

  const yearInCourseName = getAcademicYearStartFromText(course.name);

  if (yearInCourseName !== null) {
    return yearInCourseName;
  }

  const termStart = course.term?.start_at ?? course.start_at;

  if (!termStart) {
    return null;
  }

  const startDate = new Date(termStart);

  if (Number.isNaN(startDate.getTime())) {
    return null;
  }

  const calendarYear = startDate.getUTCFullYear();

  return startDate.getUTCMonth() >= ACADEMIC_YEAR_START_MONTH
    ? calendarYear
    : calendarYear - 1;
}

function getCurrentAcademicYearStart(now = new Date()) {
  const calendarYear = now.getUTCFullYear();

  return now.getUTCMonth() >= ACADEMIC_YEAR_START_MONTH
    ? calendarYear
    : calendarYear - 1;
}

function groupByAcademicYear(courses: CanvasCourse[]): AcademicYearGroup[] {
  const groups = new Map<number | null, CanvasCourse[]>();

  for (const course of courses) {
    const startYear = getCourseAcademicYearStart(course);
    const yearCourses = groups.get(startYear) ?? [];
    yearCourses.push(course);
    groups.set(startYear, yearCourses);
  }

  return [...groups.entries()]
    .map(([startYear, yearCourses]) => ({
      startYear,
      courses: yearCourses,
    }))
    .sort((left, right) => {
      if (left.startYear === null) {
        return 1;
      }

      if (right.startYear === null) {
        return -1;
      }

      return right.startYear - left.startYear;
    });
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

export function CoursesOverview({
  coursePage,
  currentPage,
}: CoursesOverviewProps) {
  const favoriteCourseIds = new Set(coursePage.favoriteCourseIds);
  const favoriteCourses = coursePage.courses.filter((course) =>
    favoriteCourseIds.has(course.id),
  );
  const otherCourses = coursePage.courses.filter(
    (course) => !favoriteCourseIds.has(course.id),
  );
  const currentAcademicYearStart = getCurrentAcademicYearStart();
  const academicYearGroups = groupByAcademicYear(otherCourses);
  const currentAcademicYearGroup = academicYearGroups.find(
    ({ startYear }) => startYear === currentAcademicYearStart,
  );
  const laterAcademicYearGroups = academicYearGroups.filter(
    ({ startYear }) => startYear !== currentAcademicYearStart,
  );
  const pageCount = laterAcademicYearGroups.length + 1;
  const selectedPage = Math.min(currentPage, pageCount);
  const visibleYearGroups =
    selectedPage === 1
      ? currentAcademicYearGroup
        ? [currentAcademicYearGroup]
        : []
      : [laterAcademicYearGroups[selectedPage - 2]].filter(Boolean);

  const hasPageContent =
    (selectedPage === 1 && favoriteCourses.length > 0) ||
    visibleYearGroups.length > 0;

  return (
    <div className={styles["courses-overview"]}>
      <section
        className={styles["courses-overview__section"]}
        aria-labelledby="teacher-courses-heading"
      >
        {selectedPage === 1 && favoriteCourses.length > 0 ? (
          <section aria-labelledby="favorite-courses-heading">
            <Title
              className={styles["courses-overview__subheading"]}
              level={3}
              id="favorite-courses-heading"
            >
              <SectionTitle icon={<PiStarFill />}>
                {formatMessage(messages.courses.favoriteCoursesCount, {
                  count: favoriteCourses.length,
                })}
              </SectionTitle>
            </Title>
            <List items={createCourseListItems(favoriteCourses)} />
          </section>
        ) : null}

        {visibleYearGroups.map(({ startYear, courses }) => {
          const headingId =
            startYear === null
              ? "archive-unknown-academic-year"
              : `archive-academic-year-${startYear}`;
          const yearLabel =
            startYear === null
              ? formatMessage(messages.courses.unknownAcademicYearCount, {
                  count: courses.length,
                })
              : formatMessage(messages.courses.academicYearCount, {
                  year: `${startYear}-${startYear + 1}`,
                  count: courses.length,
                });
          const icon =
            startYear === currentAcademicYearStart ? (
              <PiBookOpenText />
            ) : (
              <PiArchive />
            );

          return (
            <section
              className={styles["courses-overview__archive-group"]}
              aria-labelledby={headingId}
              key={headingId}
            >
              <Title
                className={styles["courses-overview__subheading"]}
                level={3}
                id={headingId}
              >
                <SectionTitle icon={icon}>{yearLabel}</SectionTitle>
              </Title>
              <List items={createCourseListItems(courses)} />
            </section>
          );
        })}

        {coursePage.pagination.total === 0 ? (
          <EmptyMessage>{messages.courses.noCourses}</EmptyMessage>
        ) : !hasPageContent ? (
          <EmptyMessage>{messages.courses.noCurrentYearCourses}</EmptyMessage>
        ) : null}

        <Pagination
          ariaLabel={messages.courses.paginationLabel}
          currentPage={selectedPage}
          currentPageLabel={formatMessage(messages.courses.pageStatus, {
            page: selectedPage,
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
