import { messages } from "@/messages";

export const mockCourses = messages.mockData.courses;

export type MockCourse = (typeof mockCourses)[number];
export type MockAssignment = MockCourse["assignments"][number];

export function getMockCourse(courseId: string) {
  return mockCourses.find((course) => course.id === courseId);
}
