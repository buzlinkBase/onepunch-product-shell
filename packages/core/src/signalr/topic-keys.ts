import type { QueryKey } from "@tanstack/react-query";

/** What each push topic refreshes: topic name → the React Query keys to invalidate. */
export type TopicKeys = Readonly<Record<string, readonly QueryKey[]>>;

/** The keys a topic refreshes; none for a topic this app doesn't know yet (a newer server). */
export function keysForTopic(
  map: TopicKeys,
  topic: string | null | undefined,
): readonly QueryKey[] {
  return (topic && map[topic]) || [];
}
