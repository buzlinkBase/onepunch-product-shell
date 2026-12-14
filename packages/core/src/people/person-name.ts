import type { Person } from "./person.model";

/** "Dela Cruz, Juan S." -- the way every app lists a person. */
export function personName(
  person: Pick<Person, "firstName" | "middleName" | "lastName">,
): string {
  const initial = person.middleName?.trim().charAt(0).toUpperCase();
  return `${person.lastName}, ${person.firstName}${initial ? ` ${initial}.` : ""}`;
}
