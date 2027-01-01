/** The colors a student can give a course. Each has a line and a tint token: `tag-red`, `tag-red-soft`. */
export const COURSE_COLORS = ['red', 'orange', 'yellow', 'lime', 'teal', 'blue', 'violet', 'pink'] as const;
export type CourseColor = (typeof COURSE_COLORS)[number];
