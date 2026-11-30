import {
  authorizeMockTeacher,
  canvasError,
  paginatedResponse,
  parsePagination,
} from "@/lib/canvas/mock-api";
import { getMockCourseForTeacher } from "@/lib/canvas/mock-data";
import { connection } from "next/server";

type AssignmentsRouteContext = {
  params: Promise<{ courseId: string }>;
};

const assignmentOrderings = new Set(["position", "name", "due_at"]);

export async function GET(
  request: Request,
  { params }: AssignmentsRouteContext,
) {
  await connection();
  const authorization = authorizeMockTeacher(request);

  if (!authorization.ok) {
    return authorization.response;
  }

  const { courseId: courseIdParam } = await params;
  const courseId = Number(courseIdParam);

  if (!Number.isSafeInteger(courseId) || courseId < 1) {
    return canvasError("Invalid course id", 400);
  }

  const record = getMockCourseForTeacher(authorization.teacherId, courseId);

  if (!record) {
    return canvasError("Course not found", 404);
  }

  const url = new URL(request.url);
  const pagination = parsePagination(url);

  if (pagination instanceof Response) {
    return pagination;
  }

  const orderBy = url.searchParams.get("order_by") ?? "position";

  if (!assignmentOrderings.has(orderBy)) {
    return canvasError("Invalid order_by", 400);
  }

  const assignments = [...record.assignments].sort((left, right) => {
    if (orderBy === "name") {
      return left.name.localeCompare(right.name);
    }

    if (orderBy === "due_at") {
      return (left.due_at ?? "").localeCompare(right.due_at ?? "");
    }

    return left.position - right.position;
  });

  return paginatedResponse(request, assignments, pagination);
}
