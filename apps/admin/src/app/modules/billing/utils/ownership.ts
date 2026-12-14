import type { OwnershipCandidateResponse } from "../models/api/response/ownership-response.model";

/** How a candidate reads in the picker: name and email, or just the email when no name is on file. */
export function candidateLabel(candidate: OwnershipCandidateResponse): string {
  const name = candidate.name?.trim();
  return name ? `${name} (${candidate.email})` : candidate.email;
}

/** What the picker's search matches: name, email and the companies they work in. */
export function candidateSearchText(
  candidate: OwnershipCandidateResponse,
): string {
  return [candidate.name ?? "", candidate.email, ...candidate.companies]
    .join(" ")
    .toLowerCase();
}

/** Whether the typed email is the signed-in owner's (case and spaces don't matter). */
export function isOwnEmail(
  typed: string,
  ownEmail: string | null | undefined,
): boolean {
  const own = (ownEmail ?? "").trim().toLowerCase();
  return own !== "" && typed.trim().toLowerCase() === own;
}

/** The company names as one readable list: "A", "A and B", "A, B and C". */
export function joinCompanies(companies: readonly string[]): string {
  if (companies.length <= 1) return companies[0] ?? "";
  return `${companies.slice(0, -1).join(", ")} and ${companies.at(-1)}`;
}
