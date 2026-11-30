import "server-only";
import { getCanvasPrincipal } from "@/lib/auth/canvas";
import {
  cacheCanvasPage,
  clearCanvasCache,
  getCanvasCacheFreshness,
  type CanvasCacheFreshness,
} from "./cache";
import { getCanvasOrigin } from "./config";
import type {
  CanvasAssignment,
  CanvasCourse,
  CanvasLinkRelations,
  CanvasPage,
  RecentTeacherAssignment,
  TeacherCoursePage,
} from "./types";

const MAX_PAGES = 1000;
const ASSIGNMENT_LOOKUP_CONCURRENCY = 4;

type CanvasRequestOptions = {
  accessToken?: string;
};

type CoursePageOptions = CanvasRequestOptions & {
  page?: number;
  perPage?: number;
};

function getApiOrigin() {
  return getCanvasOrigin();
}

async function getAccessToken(accessToken?: string) {
  if (accessToken) {
    return accessToken;
  }

  const principal = await getCanvasPrincipal();

  if (principal) {
    return principal.accessToken;
  }

  throw new Error("An authenticated Canvas session is required");
}

function parseLinkRelations(linkHeader: string | null): CanvasLinkRelations {
  const relations: CanvasLinkRelations = {};

  for (const match of linkHeader?.matchAll(/<([^>]+)>\s*;\s*rel="([^"]+)"/g) ??
    []) {
    const relation = match[2] as keyof CanvasLinkRelations;
    relations[relation] = match[1];
  }

  return relations;
}

async function requestPage<T>(
  url: URL,
  accessToken: string,
  { bypassCache = false }: { bypassCache?: boolean } = {},
): Promise<CanvasPage<T>> {
  const apiOrigin = getApiOrigin();

  if (url.origin !== apiOrigin.origin) {
    throw new Error("Canvas pagination link changed origin");
  }

  return cacheCanvasPage(
    url,
    accessToken,
    async () => {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `Canvas API request failed with status ${response.status}`,
        );
      }

      return {
        data: (await response.json()) as T[],
        links: parseLinkRelations(response.headers.get("link")),
      };
    },
    { bypassCache },
  );
}

function createApiUrl(
  path: string,
  searchParams: Record<string, string | string[]>,
) {
  const url = new URL(`/api/v1${path}`, getApiOrigin());

  for (const [key, value] of Object.entries(searchParams)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      url.searchParams.append(key, item);
    }
  }

  return url;
}

async function getAllPages<T>(
  path: string,
  searchParams: Record<string, string>,
  accessToken: string,
  { bypassCache = false }: { bypassCache?: boolean } = {},
) {
  const records: T[] = [];
  let url: URL | undefined = createApiUrl(path, searchParams);

  for (let pageCount = 0; url && pageCount < MAX_PAGES; pageCount += 1) {
    const currentPage: CanvasPage<T> = await requestPage<T>(url, accessToken, {
      bypassCache,
    });
    records.push(...currentPage.data);
    url = currentPage.links.next ? new URL(currentPage.links.next) : undefined;
  }

  if (url) {
    throw new Error("Canvas API exceeded the pagination limit");
  }

  return records;
}

export async function getTeacherCourses({
  page = 1,
  perPage = 10,
  accessToken,
}: CoursePageOptions = {}): Promise<CanvasPage<CanvasCourse>> {
  const token = await getAccessToken(accessToken);
  const url = createApiUrl("/courses", {
    enrollment_type: "teacher",
    "include[]": "term",
    page: String(page),
    per_page: String(perPage),
  });

  return requestPage<CanvasCourse>(url, token);
}

function courseIsArchived(course: CanvasCourse) {
  return course.workflow_state === "completed";
}

function compareCourseDates(
  left: string | null | undefined,
  right: string | null | undefined,
) {
  return Date.parse(right ?? "") - Date.parse(left ?? "");
}

export async function getTeacherCoursePage({
  page = 1,
  perPage = 10,
  accessToken,
}: CoursePageOptions = {}): Promise<TeacherCoursePage> {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new Error("page must be a positive integer");
  }

  if (!Number.isSafeInteger(perPage) || perPage < 1 || perPage > 100) {
    throw new Error("perPage must be between 1 and 100");
  }

  const token = await getAccessToken(accessToken);
  const [courses, favoriteCourses] = await Promise.all([
    getAllPages<CanvasCourse>(
      "/courses",
      {
        enrollment_type: "teacher",
        "include[]": "term",
        per_page: "100",
      },
      token,
    ),
    getAllPages<CanvasCourse>(
      "/users/self/favorites/courses",
      { per_page: "100" },
      token,
    ),
  ]);
  const favoriteCourseIds = new Set(favoriteCourses.map((course) => course.id));
  const archivedCourseIds = courses
    .filter(courseIsArchived)
    .map((course) => course.id);
  const orderedCourses = [...courses].sort((left, right) => {
    const favoriteOrder =
      Number(favoriteCourseIds.has(right.id)) -
      Number(favoriteCourseIds.has(left.id));

    if (favoriteOrder !== 0) {
      return favoriteOrder;
    }

    const leftArchived = courseIsArchived(left);
    const rightArchived = courseIsArchived(right);

    if (leftArchived !== rightArchived) {
      return Number(leftArchived) - Number(rightArchived);
    }

    if (leftArchived) {
      const termOrder = compareCourseDates(
        left.term?.start_at ?? left.start_at,
        right.term?.start_at ?? right.start_at,
      );

      if (termOrder !== 0) {
        return termOrder;
      }
    }

    return left.name.localeCompare(right.name);
  });
  const pageCount = Math.max(1, Math.ceil(orderedCourses.length / perPage));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * perPage;

  return {
    courses: orderedCourses.slice(start, start + perPage),
    favoriteCourseIds: [...favoriteCourseIds],
    archivedCourseIds,
    pagination: {
      page: currentPage,
      perPage,
      pageCount,
      total: orderedCourses.length,
    },
  };
}

export async function getTeacherCourse(courseId: number, accessToken?: string) {
  if (!Number.isSafeInteger(courseId) || courseId < 1) {
    throw new Error("courseId must be a positive integer");
  }

  const token = await getAccessToken(accessToken);
  const courses = await getAllPages<CanvasCourse>(
    "/courses",
    { enrollment_type: "teacher", "include[]": "term", per_page: "100" },
    token,
    { bypassCache: true },
  );

  return courses.find((course) => course.id === courseId);
}

export async function getCourseAssignments(
  courseId: number,
  { page = 1, perPage = 100, accessToken }: CoursePageOptions = {},
): Promise<CanvasPage<CanvasAssignment>> {
  if (!Number.isSafeInteger(courseId) || courseId < 1) {
    throw new Error("courseId must be a positive integer");
  }

  const token = await getAccessToken(accessToken);
  const url = createApiUrl(`/courses/${courseId}/assignments`, {
    page: String(page),
    per_page: String(perPage),
  });

  return requestPage<CanvasAssignment>(url, token);
}

export async function getAllCourseAssignments(
  courseId: number,
  accessToken?: string,
) {
  if (!Number.isSafeInteger(courseId) || courseId < 1) {
    throw new Error("courseId must be a positive integer");
  }

  const token = await getAccessToken(accessToken);

  return getAllPages<CanvasAssignment>(
    `/courses/${courseId}/assignments`,
    { per_page: "100" },
    token,
  );
}

async function mapWithConcurrency<T, R>(
  records: T[],
  concurrency: number,
  mapRecord: (record: T) => Promise<R>,
) {
  const results = new Array<R>(records.length);
  let nextIndex = 0;
  const workerCount = Math.min(concurrency, records.length);

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (nextIndex < records.length) {
        const index = nextIndex;
        nextIndex += 1;
        results[index] = await mapRecord(records[index]);
      }
    }),
  );

  return results;
}

export async function getRecentTeacherAssignments({
  limit = 8,
  accessToken,
}: CanvasRequestOptions & { limit?: number } = {}): Promise<
  RecentTeacherAssignment[]
> {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    throw new Error("limit must be between 1 and 50");
  }

  const token = await getAccessToken(accessToken);
  const courses = await getAllPages<CanvasCourse>(
    "/courses",
    {
      enrollment_type: "teacher",
      "include[]": "term",
      per_page: "100",
    },
    token,
  );
  const assignmentsByCourse = await mapWithConcurrency(
    courses,
    ASSIGNMENT_LOOKUP_CONCURRENCY,
    async (course) => ({
      course,
      assignments: await getAllPages<CanvasAssignment>(
        `/courses/${course.id}/assignments`,
        { per_page: "100" },
        token,
      ),
    }),
  );

  return assignmentsByCourse
    .flatMap(({ course, assignments }) =>
      assignments.map((assignment) => ({
        assignment,
        course: {
          id: course.id,
          name: course.name,
          course_code: course.course_code,
        },
      })),
    )
    .sort(
      (left, right) =>
        Date.parse(right.assignment.updated_at ?? right.assignment.created_at) -
        Date.parse(left.assignment.updated_at ?? left.assignment.created_at),
    )
    .slice(0, limit);
}

export async function getCanvasOverviewCacheState({
  accessToken,
  perPage = 8,
}: CanvasRequestOptions & {
  perPage?: number;
} = {}): Promise<CanvasCacheFreshness> {
  const token = await getAccessToken(accessToken);

  await Promise.all([
    getTeacherCoursePage({ page: 1, perPage, accessToken: token }),
    getRecentTeacherAssignments({ limit: 8, accessToken: token }),
  ]);

  return getCanvasCacheFreshness(token, getApiOrigin());
}

export async function refreshCanvasOverviewCache({
  accessToken,
  perPage = 8,
}: CanvasRequestOptions & {
  perPage?: number;
} = {}): Promise<CanvasCacheFreshness> {
  const token = await getAccessToken(accessToken);
  clearCanvasCache(token, getApiOrigin());

  try {
    return await getCanvasOverviewCacheState({ accessToken: token, perPage });
  } catch (error) {
    clearCanvasCache(token, getApiOrigin());
    throw error;
  }
}
