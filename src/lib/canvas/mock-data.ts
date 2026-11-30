import type { CanvasAssignment, CanvasCourse } from "./types";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const REFERENCE_TIME = Date.UTC(2026, 10, 16, 12);

export type MockPrincipal = {
  id: string;
  name: string;
  role: "teacher" | "student";
};

export type MockCourseRecord = {
  teacherId: string;
  enrollmentState: "active" | "completed";
  course: CanvasCourse;
  assignments: CanvasAssignment[];
};

const mockFavoriteCourseIdsByTeacher: Record<string, number[]> = {
  "teacher-ada": [4101],
  "teacher-elin": [5101],
};

const mockPrincipalsByToken: Record<string, MockPrincipal> = {
  "mock-teacher-ada-token": {
    id: "teacher-ada",
    name: "Ada Voorbeeld",
    role: "teacher",
  },
  "mock-teacher-elin-token": {
    id: "teacher-elin",
    name: "Elin Voorbeeld",
    role: "teacher",
  },
  "mock-student-sample-token": {
    id: "student-sample",
    name: "Student Voorbeeld",
    role: "student",
  },
};

const defaultAssignmentNames = [
  "Voorbeeldopdracht: Reflectie op lesobservatie",
  "Voorbeeldopdracht: Een activerend lesontwerp",
  "Voorbeeldopdracht: Leerdoelen formuleren",
  "Voorbeeldopdracht: Een plan voor evaluatie",
];

const assignmentNamesByCourse: Record<string, string[]> = {
  "@Work3": [
    "Praktijkcase: een werkproces verbeteren",
    "Reflectie op professionele groei",
  ],
  "Content Management Systems": [
    "Een website opzetten in WordPress",
    "Contentstructuur en redactionele kalender",
  ],
  "Graphic Design": [
    "Visuele identiteit voor een fictief merk",
    "Campagneposter voor een evenement",
  ],
  "Vector Graphics": [
    "Een iconenset ontwerpen",
    "Een illustratie met Bézier-curves",
  ],
};

const adaCourseNames = [
  "@Work3",
  "Content Management Systems",
  "Graphic Design",
  "Vector Graphics",
];

const elinCourseNames = [
  "Projectmatig werken",
  "Communicatie in de klas",
  "Begeleiden en evalueren",
];

function dateAtOffset(dayOffset: number) {
  return new Date(REFERENCE_TIME + dayOffset * DAY_IN_MS).toISOString();
}

function buildTeacherCourses(
  teacherId: string,
  userId: number,
  firstCourseId: number,
  courseNames: string[],
  completedFromIndex: number,
): MockCourseRecord[] {
  return courseNames.map((courseName, index) => {
    const courseId = firstCourseId + index;
    const isCompleted = index >= completedFromIndex;
    const archivedIndex = index - completedFromIndex;
    const academicYear = isCompleted
      ? archivedIndex < 2
        ? "2025-2026"
        : "2024-2025"
      : "2026-2027";
    const semester = isCompleted
      ? archivedIndex % 2 === 0
        ? "Semester 2"
        : "Semester 1"
      : "Semester 1";
    const startYear = Number(academicYear.slice(0, 4));
    const startsInSecondSemester = semester === "Semester 2";
    const startAt = startsInSecondSemester
      ? `${startYear + 1}-02-01T00:00:00.000Z`
      : `${startYear}-09-01T00:00:00.000Z`;
    const endAt = startsInSecondSemester
      ? `${startYear + 1}-06-30T23:59:59.000Z`
      : `${startYear + 1}-01-31T23:59:59.000Z`;
    const termId = startYear * 10 + (startsInSecondSemester ? 2 : 1);
    const enrollmentState = isCompleted ? "completed" : "active";
    const courseUpdatedAt = dateAtOffset(-(index * 4));
    const courseAssignmentNames =
      assignmentNamesByCourse[courseName] ?? defaultAssignmentNames;
    const assignments = courseAssignmentNames
      .slice(0, 2)
      .map((name, assignmentIndex) => {
        const daysAgo = index * 4 + assignmentIndex + 1;

        return {
          id: courseId * 10 + assignmentIndex + 1,
          course_id: courseId,
          name,
          description: "",
          due_at: dateAtOffset(
            isCompleted
              ? -365 + assignmentIndex * 14
              : 14 + assignmentIndex * 7,
          ),
          created_at: dateAtOffset(-daysAgo - 3),
          updated_at: dateAtOffset(-daysAgo),
          points_possible: 20,
          assignment_group_id: courseId * 10,
          position: assignmentIndex + 1,
          published: true,
          submission_types: ["online_text_entry"],
        } satisfies CanvasAssignment;
      });

    return {
      teacherId,
      enrollmentState,
      course: {
        id: courseId,
        name: `${courseName}`,
        course_code: `DEMO-${courseId}`,
        workflow_state: isCompleted ? "completed" : "available",
        account_id: 1,
        enrollment_term_id: termId,
        start_at: startAt,
        end_at: endAt,
        created_at: `${startYear}-08-01T00:00:00.000Z`,
        updated_at: courseUpdatedAt,
        time_zone: "Europe/Brussels",
        enrollments: [
          {
            type: "teacher",
            role: "TeacherEnrollment",
            role_id: 3,
            user_id: userId,
            enrollment_state: enrollmentState,
          },
        ],
        term: {
          id: termId,
          name: `${academicYear} ${semester}`,
          start_at: startAt,
          end_at: endAt,
        },
      },
      assignments,
    };
  });
}

export const mockCourseRecords = [
  ...buildTeacherCourses("teacher-ada", 81001, 4101, adaCourseNames, 8),
  ...buildTeacherCourses("teacher-elin", 82001, 5101, elinCourseNames, 2),
];

export function getMockPrincipal(token: string | undefined) {
  return token ? mockPrincipalsByToken[token] : undefined;
}

export function getMockCoursesForTeacher(teacherId: string) {
  return mockCourseRecords.filter((record) => record.teacherId === teacherId);
}

export function getMockFavoriteCoursesForTeacher(teacherId: string) {
  const teacherCourses = getMockCoursesForTeacher(teacherId);
  const favoriteCourseIds = mockFavoriteCourseIdsByTeacher[teacherId];

  if (!favoriteCourseIds?.length) {
    return teacherCourses
      .filter((record) => record.enrollmentState === "active")
      .slice(0, 5)
      .map((record) => record.course);
  }

  return teacherCourses
    .filter((record) => favoriteCourseIds.includes(record.course.id))
    .map((record) => record.course);
}

export function getMockCourseForTeacher(teacherId: string, courseId: number) {
  return mockCourseRecords.find(
    (record) => record.teacherId === teacherId && record.course.id === courseId,
  );
}
