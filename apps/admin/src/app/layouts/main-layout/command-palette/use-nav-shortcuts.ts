import { useEffect } from "react";
import { message } from "antd";
import { useRouterState } from "@tanstack/react-router";
import { useAuthUser } from "@onepunch/core/auth/use-auth-user";
import { findNavItem } from "../navigation";
import { useNavShortcutsStore, useUserShortcuts } from "./nav-shortcuts.store";
import { MAX_PINNED_PAGES } from "./nav-shortcuts.util";

/** The signed-in person's pinned and recent pages. Records each menu page they open. */
export function useNavShortcuts() {
  const userKey = useAuthUser()?.email;
  // A page under a menu page (one role, one user) counts as that menu page.
  const currentPath = useRouterState({
    select: (s) => findNavItem(s.location.pathname)?.path,
  });
  const { pinned, recent } = useUserShortcuts(userKey);
  const visit = useNavShortcutsStore((s) => s.visit);
  const toggle = useNavShortcutsStore((s) => s.togglePin);

  useEffect(() => {
    if (userKey && currentPath) visit(userKey, currentPath);
  }, [userKey, currentPath, visit]);

  const togglePin = (path: string) => {
    if (userKey && !toggle(userKey, path)) {
      message.info(
        `You can pin up to ${MAX_PINNED_PAGES} pages. Unpin one to add another.`,
      );
    }
  };

  return { pinned, recent, currentPath, togglePin };
}
