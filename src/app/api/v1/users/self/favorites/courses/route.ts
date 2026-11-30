import {
  authorizeMockTeacher,
  paginatedResponse,
  parsePagination,
} from "@/lib/canvas/mock-api";
import { getMockFavoriteCoursesForTeacher } from "@/lib/canvas/mock-data";
import { connection } from "next/server";

export async function GET(request: Request) {
  await connection();
  const authorization = authorizeMockTeacher(request);

  if (!authorization.ok) {
    return authorization.response;
  }

  const pagination = parsePagination(new URL(request.url));

  if (pagination instanceof Response) {
    return pagination;
  }

  return paginatedResponse(
    request,
    getMockFavoriteCoursesForTeacher(authorization.teacherId),
    pagination,
  );
}
