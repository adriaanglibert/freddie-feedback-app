import { Suspense } from "react";
import { LoadingFallback } from "@/components";
import { getTeacherCoursePage } from "@/lib/canvas/server";
import { messages } from "@/messages";
import { CoursesOverview } from "../CoursesOverview";

const COURSES_PER_PAGE = 100;

type CoursesPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default function CoursesPage({ searchParams }: CoursesPageProps) {
  return (
    <Suspense
      fallback={<LoadingFallback>{messages.courses.loading}</LoadingFallback>}
    >
      <CoursesPageData searchParams={searchParams} />
    </Suspense>
  );
}

async function CoursesPageData({ searchParams }: CoursesPageProps) {
  const { page: pageParam } = await searchParams;
  const requestedPage = Number(pageParam ?? 1);
  const requestedCategoryPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const firstCoursePage = await getTeacherCoursePage({
    page: 1,
    perPage: COURSES_PER_PAGE,
  });
  const remainingCoursePages = await Promise.all(
    Array.from(
      { length: firstCoursePage.pagination.pageCount - 1 },
      (_, index) =>
        getTeacherCoursePage({
          page: index + 2,
          perPage: COURSES_PER_PAGE,
        }),
    ),
  );
  const coursePage = {
    ...firstCoursePage,
    courses: [firstCoursePage, ...remainingCoursePages].flatMap(
      ({ courses }) => courses,
    ),
  };

  return (
    <CoursesOverview
      coursePage={coursePage}
      currentPage={requestedCategoryPage}
    />
  );
}
