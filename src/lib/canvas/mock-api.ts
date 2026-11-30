import { getMockPrincipal } from "./mock-data";

export type MockTeacherAuthorization =
  | { ok: true; teacherId: string }
  | { ok: false; response: Response };

export type PaginationOptions = {
  page: number;
  perPage: number;
};

export function authorizeMockTeacher(
  request: Request,
): MockTeacherAuthorization {
  if (process.env.NODE_ENV === "production") {
    return {
      ok: false,
      response: Response.json(
        { errors: [{ message: "Not found" }] },
        { status: 404, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const principal = getMockPrincipal(token);

  if (!principal) {
    return {
      ok: false,
      response: Response.json(
        { errors: [{ message: "Unauthorized" }] },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  if (principal.role !== "teacher") {
    return {
      ok: false,
      response: Response.json(
        { errors: [{ message: "Forbidden" }] },
        { status: 403, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }

  return { ok: true, teacherId: principal.id };
}

export function parsePagination(url: URL): PaginationOptions | Response {
  const page = Number(url.searchParams.get("page") ?? 1);
  const perPage = Number(url.searchParams.get("per_page") ?? 10);

  if (!Number.isSafeInteger(page) || page < 1) {
    return Response.json(
      { errors: [{ message: "page must be a positive integer" }] },
      { status: 400 },
    );
  }

  if (!Number.isSafeInteger(perPage) || perPage < 1 || perPage > 100) {
    return Response.json(
      { errors: [{ message: "per_page must be between 1 and 100" }] },
      { status: 400 },
    );
  }

  return { page, perPage };
}

export function paginatedResponse<T>(
  request: Request,
  records: T[],
  { page, perPage }: PaginationOptions,
) {
  const pageCount = Math.max(1, Math.ceil(records.length / perPage));
  const pageUrl = (pageNumber: number) => {
    const url = new URL(request.url);
    url.searchParams.set("page", String(pageNumber));
    url.searchParams.set("per_page", String(perPage));
    return url.toString();
  };
  const links = [
    `<${pageUrl(page)}>; rel="current"`,
    `<${pageUrl(1)}>; rel="first"`,
    ...(page > 1 ? [`<${pageUrl(page - 1)}>; rel="prev"`] : []),
    ...(page < pageCount ? [`<${pageUrl(page + 1)}>; rel="next"`] : []),
    `<${pageUrl(pageCount)}>; rel="last"`,
  ];
  const start = (page - 1) * perPage;

  return Response.json(records.slice(start, start + perPage), {
    headers: {
      Link: links.join(", "),
      "Cache-Control": "no-store",
    },
  });
}

export function canvasError(message: string, status: number) {
  return Response.json(
    { errors: [{ message }] },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
