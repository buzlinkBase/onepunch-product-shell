/** Fewer rows than this are not worth scrolling in, so the grid takes a full window instead. */
export const MIN_TABLE_BODY_HEIGHT = 240;
// App header (64px) plus the column headings, both above the rows once scrolled to.
const HEADINGS_HEIGHT = 104;

interface FitTableMeasure {
  viewportHeight: number;
  /** Top of the rows, measured from the top of the document. */
  bodyTop: number;
  /** Room needed under the rows: summary, pagination and page padding. */
  below: number;
}

/** Height of the rows that keeps the sideways scrollbar and pagination in the window. */
export function fitTableHeight({
  viewportHeight,
  bodyTop,
  below,
}: FitTableMeasure): number {
  const left = Math.floor(viewportHeight - bodyTop - below);
  if (left >= MIN_TABLE_BODY_HEIGHT) return left;
  return Math.max(
    MIN_TABLE_BODY_HEIGHT,
    Math.floor(viewportHeight - HEADINGS_HEIGHT - below),
  );
}
