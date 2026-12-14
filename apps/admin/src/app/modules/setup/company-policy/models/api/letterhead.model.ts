/** The two full-width page images. */
export type LetterheadBanner = "Header" | "Footer";

/** How a kind of printout is headed: logo beside the details, full header and footer images, or text alone. */
export const LETTERHEAD_STYLES = ["Logo", "Full", "Text"] as const;

export type LetterheadStyle = (typeof LETTERHEAD_STYLES)[number];
