import {
  authorizeMockTeacher,
  canvasError,
  paginatedResponse,
  parsePagination,
} from "@/lib/canvas/mock-api";
import { getMockCoursesForTeacher } from "@/lib/canvas/mock-data";
import type { CanvasCourse } from "@/lib/canvas/types";
import { connection } from "next/server";

const courseStates = new Set([
  "unpublished",
  "available",
  "completed",
  "deleted",
]);
const enrollmentStates = new Set(["active", "invited_or_pending", "completed"]);

export async function GET(request: Request) {
  await connection();
  const authorization = authorizeMockTeacher(request);

  if (!authorization.ok) {
    return authorization.response;
  }

  const url = new URL(request.url);
  const enrollmentType = url.searchParams.get("enrollment_type");

  if (enrollmentType && enrollmentType !== "teacher") {
    return canvasError("Only teacher course listings are available", 400);
  }

  const pagination = parsePagination(url);

  if (pagination instanceof Response) {
    return pagination;
  }

  const requestedStates = url.searchParams.getAll("state[]");
  const enrollmentState = url.searchParams.get("enrollment_state");
  const includesTerm = url.searchParams.getAll("include[]").includes("term");

  if (requestedStates.some((state) => !courseStates.has(state))) {
    return canvasError("Invalid course state", 400);
  }

  if (enrollmentState && !enrollmentStates.has(enrollmentState)) {
    return canvasError("Invalid enrollment_state", 400);
  }

  const records = getMockCoursesForTeacher(authorization.teacherId);
  const courses: CanvasCourse[] = records
    .filter(
      (record) =>
        (requestedStates.length > 0
          ? requestedStates.includes(record.course.workflow_state)
          : record.course.workflow_state !== "deleted") &&
        (!enrollmentState || record.enrollmentState === enrollmentState),
    )
    .map(({ course }) => {
      if (includesTerm) {
        return course;
      }

      const courseWithoutTerm = { ...course };
      delete courseWithoutTerm.term;
      return courseWithoutTerm;
    });

  return paginatedResponse(request, courses, pagination);
}
