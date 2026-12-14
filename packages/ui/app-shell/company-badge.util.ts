/** The first letters of a name's first two words, e.g. "JDA Security Services" -> "JS". */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);

  if (!words.length) return "OP";

  return words.map((word) => word[0]?.toUpperCase() ?? "").join("");
}

/** The side menu's company badge: the company's own short name, else its initials. */
export function companyBadgeText(
  shortName: string | null | undefined,
  companyName: string,
): string {
  return shortName?.trim() || getInitials(companyName);
}

/** Font size by text length, so a 3-4 character short name still fits the badge. */
const BADGE_TEXT_CLASS_BY_LENGTH: Record<number, string> = {
  3: "text-sm",
  4: "text-xs",
};

export function companyBadgeTextClass(text: string): string {
  return BADGE_TEXT_CLASS_BY_LENGTH[text.length] ?? "text-base";
}
