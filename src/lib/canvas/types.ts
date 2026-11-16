export type CanvasEnrollment = {
  type: string;
  role: string;
  role_id: number;
  user_id: number;
  enrollment_state: "active" | "completed" | "invited_or_pending";
};

export type CanvasTerm = {
  id: number;
  name: string;
  start_at: string;
  end_at: string | null;
};

export type CanvasCourse = {
  id: number;
  name: string;
  course_code: string;
  workflow_state: "available" | "completed" | "unpublished" | "deleted";
  account_id: number;
  enrollment_term_id: number | null;
  start_at: string | null;
  end_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  time_zone: string;
  enrollments: CanvasEnrollment[];
  term?: CanvasTerm | null;
};

export type CanvasAssignment = {
  id: number;
  course_id: number;
  name: string;
  description: string;
  due_at: string | null;
  created_at: string;
  updated_at: string;
  points_possible: number;
  assignment_group_id: number;
  position: number;
  published: boolean;
  submission_types: string[];
};

export type CanvasLinkRelations = Partial<
  Record<"current" | "first" | "last" | "next" | "prev", string>
>;

export type CanvasPage<T> = {
  data: T[];
  links: CanvasLinkRelations;
};

export type RecentTeacherAssignment = {
  assignment: CanvasAssignment;
  course: Pick<CanvasCourse, "id" | "name" | "course_code">;
};

export type TeacherCoursePage = {
  courses: CanvasCourse[];
  favoriteCourseIds: number[];
  archivedCourseIds: number[];
  pagination: {
    page: number;
    perPage: number;
    pageCount: number;
    total: number;
  };
};
