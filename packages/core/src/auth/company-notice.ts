import { notification } from "antd";
import { queryClient } from "../query-client";

/**
 * When a tab's company changes underneath its page (the person lost access to it, so a refresh came
 * back for another company), the page, its cached data and any unsaved form all belong to the old
 * company. Nothing more is sent from it: the request that noticed is refused with this error, and
 * the tab reloads in the company it is in now, saying why.
 */
export class CompanyChangedError extends Error {
  constructor() {
    super("This tab's company changed, so the request was not sent.");
    this.name = "CompanyChangedError";
  }
}

export function isCompanyChangedError(error: unknown): boolean {
  return error instanceof Error && error.name === "CompanyChangedError";
}

const NOTICE_KEY = "auth_company_notice";

/** Reloads this tab at "/" in the company it is in now; the next page shows `message`. */
export function restartInCurrentCompany(message: string): void {
  try {
    sessionStorage.setItem(NOTICE_KEY, message);
  } catch {
    // Storage blocked: reload without the notice.
  }
  queryClient.clear();
  window.location.replace("/");
}

/** The notice left by restartInCurrentCompany, read once. */
export function takeCompanyNotice(): string | null {
  try {
    const message = sessionStorage.getItem(NOTICE_KEY);
    sessionStorage.removeItem(NOTICE_KEY);
    return message;
  } catch {
    return null;
  }
}

/** Shows the pending notice, if any. Call once the app's layout has mounted. */
export function showPendingCompanyNotice(): void {
  const message = takeCompanyNotice();
  if (!message) return;
  notification.warning({
    title: "Company changed",
    description: message,
    duration: 0,
    placement: "top",
  });
}

export function lostCompanyMessage(
  lostName: string | null | undefined,
  nowName: string | null | undefined,
): string {
  const lost = lostName
    ? `You no longer have access to ${lostName}.`
    : "You no longer have access to that company.";
  return nowName ? `${lost} This tab now shows ${nowName}.` : lost;
}
