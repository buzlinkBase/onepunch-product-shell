export const HOME_LABEL = {
  MORNING: "Good morning",
  AFTERNOON: "Good afternoon",
  EVENING: "Good evening",
  SUBTITLE:
    "Your company, people, access and subscription, shared by every One Punch app.",

  USERS: "Users",
  USERS_HINT_INVITED: (count: number) =>
    `${count} invitation${count === 1 ? "" : "s"} pending`,
  USERS_HINT_NONE: "No pending invitations",
  ROLES: "Roles",
  ROLES_HINT: "Who can do what",
  ORGANIZATION: "Organization units",
  ORGANIZATION_HINT_EMPTY: "Add your first branch",
  STORAGE: "Storage used",
  STORAGE_UNLIMITED: "No storage limit",
  STORAGE_OF: (used: string, limit: string) => `${used} of ${limit}`,

  SHORTCUTS: "Shortcuts",

  ACTIVITY: "Recent activity",
  ACTIVITY_EMPTY: "Nothing recorded yet.",
  ACTIVITY_VIEW_ALL: "View audit trail",
  ACTIVITY_SOMEONE: "System",

  PLAN: "Subscription",
  PLAN_NONE: "No plan",
  TRIAL_ENDS: (date: string) => `Free trial ends ${date}`,
  ENDS_ON: (date: string) => `Ends ${date}`,
  RENEWS_ON: (date: string) => `Renews ${date}`,
  MANAGE_BILLING: "Manage billing",
  YOUR_APPS: "Your apps",
  CURRENT_APP: "You're here",

  PROFILE: "Company profile",
  PROFILE_COMPLETE: "Every detail is filled in.",
  PROFILE_MISSING: "Still missing:",
  PROFILE_MORE: (count: number) => `and ${count} more`,
  PROFILE_EDIT: "Complete details",
  PROFILE_VIEW: "View details",
};
