/** CourseBox has this size in tokens.css (spacing-course-w, spacing-course-h). A browser test compares them. */
export const BOX = { width: 144, height: 36 };
/** Room above the first row for the year and term headers. */
export const HEADER = 96;
/** The same on a printed page, before it is scaled to fit. */
export const PAPER_BOX = { width: 92, height: 30 };

export interface Sizes {
  box: { width: number; height: number };
  header: number;
  /** The least room left of the first column. */
  margin: number;
  /** Between two arrows side by side. */
  lane: number;
  /** The least room between two columns, and between two rows. */
  gutter: number;
  channel: number;
  /** Between a box and the first arrow beside it. */
  clear: number;
  /** Between two arrows that enter the same box. */
  port: number;
}
export const SCREEN: Sizes = { box: BOX, header: HEADER, margin: 24, lane: 8, gutter: 40, channel: 12, clear: 16, port: 7 };
export const PAPER: Sizes = { box: PAPER_BOX, header: 0, margin: 6, lane: 4, gutter: 18, channel: 8, clear: 7, port: 5 };
