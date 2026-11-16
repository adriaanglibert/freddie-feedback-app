import { Suspense } from "react";
import { LoadingFallback } from "@/components";
import { getTeacherCoursePage } from "@/lib/canvas/server";
import { messages } from "@/messages";
import { CoursesOverview } from "../CoursesOverview";

const COURSES_PER_PAGE = 8;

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
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;
  const coursePage = await getTeacherCoursePage({
    page,
    perPage: COURSES_PER_PAGE,
  });

  return <CoursesOverview coursePage={coursePage} />;
}
