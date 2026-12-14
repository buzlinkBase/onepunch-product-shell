import { HOME_LABEL } from "../constants/label.const";

/** "Good morning" before noon, "Good afternoon" until 6 PM, "Good evening" after. */
export function greetingFor(hour: number): string {
  if (hour < 12) return HOME_LABEL.MORNING;
  if (hour < 18) return HOME_LABEL.AFTERNOON;
  return HOME_LABEL.EVENING;
}

/** The first word of a person's name, or nothing when there's no name. */
export function firstName(name: string | null | undefined): string {
  return name?.trim().split(/\s+/)[0] ?? "";
}
