import type { HelpArticle } from "@onepunch/ui/help/help-article.model";

/** The company, its organization, who may do what, and the subscription. */
export const ADMIN_ARTICLES: HelpArticle[] = [
  {
    id: "company-details",
    title: "Company details",
    audience: "admin",
    chapter: "Company",
    summary:
      "The name, contact details, address, registration and tax identity every app uses.",
    purpose: [
      "Every One Punch app prints and shows these: HRIS on payslips, government reports and letterheads. Change them here once.",
    ],
    paths: ["/company"],
    sections: [
      {
        heading: "Edit them",
        steps: [
          { text: "Open Company.", link: { label: "Company", to: "/company" } },
          {
            text: "Pick a section from the list on the left (Profile, Address, Registration and tax, Classification, Branding, Regional settings) and change what you need. On a phone, pick it from Jump to section.",
          },
          {
            text: "Click Save changes once: it saves every section. Edits stay while you switch sections. A red count beside a section shows how many of its fields need fixing.",
          },
          {
            text: "Branding: pick the brand color, or type a hex code like #2563EB. It previews as you pick and, once saved, themes every One Punch app for your company. Clear it for the default green.",
          },
        ],
        tips: [
          "Industry and sub-industry are required: the sub-industry switches features on in the apps, e.g. cash bond and licenses for security agencies.",
          "The short name (up to 4 letters or numbers) fills the badge in each app's menu.",
          "HRIS's own details (SSS, PhilHealth and Pag-IBIG numbers, payroll contacts, employee numbering, letterheads) stay in HRIS's Company Settings.",
        ],
      },
    ],
    related: ["organization"],
  },
  {
    id: "organization",
    title: "Organization: branches, departments and sites",
    audience: "admin",
    chapter: "Company",
    summary: "Add, rename or delete the units people and records belong to.",
    purpose: [
      "Branches, departments, sections, positions and project sites are shared by every One Punch app. Each app adds its own details to them, e.g. HRIS's heads, geofences and rates.",
    ],
    permission: "Organization Setup:View",
    paths: ["/organization"],
    sections: [
      {
        heading: "Add one",
        steps: [
          {
            text: "Open the list under Organization (e.g. Departments).",
            link: { label: "Departments", to: "/organization/departments" },
          },
          {
            text: "Click Add, fill in the code, the name and where it sits (a section's department, a project site's branch), and click Save.",
          },
          { text: "Use the row's icons to edit or delete." },
        ],
        tips: [
          "Codes are unique within each list.",
          "Add branches before their project sites. A branch or department with units under it can't be deleted.",
          "Then open the unit in HRIS (Setup › Organization) to fill in HRIS's details.",
        ],
      },
    ],
    related: ["company-details"],
  },
  {
    id: "employees",
    title: "Employees",
    audience: "admin",
    chapter: "Company",
    summary: "Keep the list of people who work for the company.",
    purpose: [
      "Employees are shared by every One Punch app. With HRIS you can add and edit them in either app; pay and HR details stay in HRIS.",
    ],
    permission: "Workforce Setup:View",
    paths: ["/employees"],
    sections: [
      {
        heading: "Add an employee",
        steps: [
          {
            text: "Open Organization › Employees.",
            link: { label: "Employees", to: "/employees" },
          },
          {
            text: "Click Add employee, enter at least the first and last name, and click Save.",
          },
        ],
        tips: [
          "Add branches, departments and positions first to pick them here.",
          "Employee numbers and emails can't be shared by two employees.",
          "With HRIS, a person added here is left out of DTR and payroll until HR completes and saves their record there.",
        ],
      },
      {
        heading: "When someone leaves",
        steps: [{ text: "Edit the employee, tick Separated and click Save." }],
        tips: [
          "Separated employees don't count toward your plan's limit. Delete only a record added by mistake.",
          "With HRIS, separate, rehire or delete the employee in HRIS instead.",
        ],
      },
    ],
    related: ["organization"],
  },
  {
    id: "shared-records",
    title: "Clients, suppliers and other shared records",
    audience: "admin",
    chapter: "Company",
    summary:
      "Keep one list of clients, suppliers, consumers and items for every app.",
    purpose: [
      "Only the basic details are here: code, name, contact, address and TIN. Change them here or in the app you work in; the other apps follow within a few seconds. Everything else stays in the app that uses it, e.g. a client's rates in HRIS or an item's stock in Procurement.",
    ],
    paths: ["/records"],
    sections: [
      {
        heading: "Add or change one",
        steps: [
          { text: "Open Shared Records and choose a list, e.g. Clients." },
          { text: "Click Add, or the pencil on a row." },
          { text: "Fill in the basic details and click Save." },
        ],
        tips: [
          "You see only the lists your plan's apps use and your role lets you view.",
          "To stop using a record, edit it and clear Active. Its history stays in every app.",
          "Tick Show inactive to find one that was closed.",
        ],
      },
      {
        heading: "Which app uses which list",
        body: [
          "Clients: HRIS, Accounting, and the client a Procurement post belongs to.",
          "Suppliers: Procurement and Accounting.",
          "Consumers: Water Works only. Add and close them there; edit their name and contact in either app.",
          "Items, item categories and units: Procurement. Change an item's counting unit there, since its stock is counted in it.",
        ],
      },
      {
        heading: "Client addresses in Accounting",
        body: [
          "Accounting bills a client at its own contact and address. A change here reaches it only when Accounting still had the old value or none, so a separate billing address is never replaced.",
        ],
      },
      {
        heading: "The same company listed twice",
        body: [
          "A client or supplier that was typed in two apps before the lists were joined shows twice. Keep the one your documents use and make the other inactive.",
        ],
      },
    ],
    related: ["employees", "organization"],
  },
  {
    id: "audit-trail",
    title: "Audit trail",
    audience: "admin",
    chapter: "Users & Access",
    summary: "See who changed what and when, in every One Punch app.",
    purpose: [
      "Use it to answer 'who changed this employee's rate?' or 'who gave this user the Admin role?'.",
    ],
    permission: "Audit Trail:View",
    paths: ["/security/audit"],
    sections: [
      {
        heading: "Steps",
        steps: [
          {
            text: "Open Users & Access › Audit Trail.",
            link: { label: "Audit Trail", to: "/security/audit" },
          },
          {
            text: "Filter by date, action (e.g. Update, Approve, Login), module or user.",
          },
          {
            text: "Open an entry to see which fields changed, with old and new values.",
          },
        ],
        tips: [
          "In Users, the activity icon on a user opens the trail filtered to that person.",
          "It starts from when your company moved to the Admin app. Earlier HRIS history is in HRIS's Security › Audit.",
        ],
      },
    ],
    related: ["users-invite", "roles-permissions"],
  },
  {
    id: "users-invite",
    title: "Inviting users and managing access",
    audience: "admin",
    chapter: "Access & approvals",
    summary:
      "Invite employees and client logins, and manage their roles and access.",
    purpose: [
      "A login gets someone in, and a role decides what they can do. Inviting by email means only the people you choose can join.",
    ],
    permission: ["Users:View", "Tenant Members:Manage"],
    paths: ["/security/users"],
    sections: [
      {
        heading: "Invite people",
        steps: [
          {
            text: "Open Users & Access › Users and click Invite Users.",
            link: { label: "Users", to: "/security/users" },
          },
          {
            text: "Choose Employee or Client. For client logins, pick the client. Needs a plan with the client portal; without it the Client option is disabled and the Clients list hidden.",
          },
          {
            text: "Paste or type up to 100 email addresses. Each chip shows whether it can be invited; employee emails must match an employee record.",
          },
          {
            text: "The role defaults to Employee or Client. Choosing another needs the Assign Role permission, and you must hold its permissions yourself.",
          },
          {
            text: "Click Send Invitations. Each email link is valid for 7 days.",
          },
        ],
        tips: [
          "You can also invite a single employee from the Employee list.",
          "To let someone invite without seeing users, give their role only Users Invite. They get Users & Access › Invite Users.",
          "A missing role or client has an Add new option at the top of its list. It opens in a new tab; save it there, then come back and pick it.",
        ],
      },
      {
        heading: "Manage existing users",
        steps: [
          {
            text: "Use the tabs for All, Employees, Clients or Others. Type and Linked To show who each login belongs to.",
          },
          {
            text: "Turn the status switch off to revoke access, or on to restore it.",
          },
          {
            text: "Tick several rows to Activate, Revoke or Remove them together.",
          },
          {
            text: "Click the edit icon to change a user's roles.",
          },
        ],
        warning:
          "The Owner can't be changed or removed, and you can't give a role with more permissions than you have.",
      },
    ],
    related: ["roles-permissions", "audit-trail"],
  },
  {
    id: "roles-permissions",
    title: "Roles and permissions",
    audience: "admin",
    chapter: "Access & approvals",
    summary: "Create custom roles and grant confidential-record access.",
    purpose: [
      "A role is a named set of permissions, and each permission is one action on one screen.",
    ],
    permission: ["Roles:View", "Tenant Roles:Manage"],
    paths: ["/security/roles", "/security/permissions"],
    sections: [
      {
        heading: "Built-in roles",
        body: [
          "Owner has full access. Admin manages the company, except confidential records. Employee has My Portal. Client and Member have no permissions until you give them some. Roles and permissions of apps your plan doesn't include are hidden.",
        ],
      },
      {
        heading: "Create a custom role",
        steps: [
          {
            text: 'Open Users & Access › Roles and create a role (e.g. "Payroll Officer") and click Save. Its permissions then appear.',
            link: { label: "Roles", to: "/security/roles" },
          },
          {
            text: "Tick its permissions, such as View, Create, Edit, Delete, Approve or Export per screen. Hover to see what each allows. To find one, type in the search box: it looks through every app.",
          },
          {
            text: "Click Save at the bottom: it saves the name, description and permissions of every app together. Then give the role to users from Users & Access › Users.",
          },
        ],
      },
      {
        heading: "Who can open 201 files",
        body: [
          "Opening an employee's record takes a Workforce Setup permission (View, Create or Edit); printing the 201 takes Workforce Setup: Export. Other roles, such as payroll or leave, still pick employees on their own screens but see only names, numbers and where they work.",
          "Employee-only accounts see their own record in My Portal and no one else's.",
        ],
      },
      {
        heading: "Confidential records",
        body: [
          "Access sees everything about confidential employees, including pay. Operations sees attendance, schedules and requests, but not pay. Entries can manage cash bond, allowances and loans, but not pay. Only the Owner assigns these.",
        ],
      },
    ],
    related: ["users-invite"],
  },
  {
    id: "billing-plans",
    title: "Billing: plans and payments",
    audience: "admin",
    chapter: "Billing & storage",
    summary: "Choose a plan, and pay or renew it online.",
    purpose: [
      "Your plan decides which parts of the system, how many employees and how much storage you get.",
    ],
    permission: "Billing:View",
    paths: ["/billing"],
    sections: [
      {
        heading: "Your plan at a glance",
        steps: [
          {
            text: "Open Subscription › Billing. Current plan shows status (Free trial, Active, Payment overdue, Suspended and so on), the period or trial end and next payment.",
            link: { label: "Billing", to: "/billing" },
          },
          {
            text: "Usage compares against limits: employees (across all your companies), admin users and biometric devices (per company), companies and file storage.",
          },
          {
            text: "Payments lists every payment, including storage payments and refunds, itemized.",
          },
        ],
      },
      {
        heading: "Choose or change a plan",
        steps: [
          {
            text: "Click Choose a plan (or Change plan) and pick Monthly or Annual. One price covers your whole account, not each employee.",
          },
          {
            text: "Each card lists its Systems (such as HRMS) and HRMS features. A feature not included shows a lock on its menu item.",
          },
          {
            text: "Click Pay to pay online. The plan is active once payment goes through, and a receipt is emailed. You can also Pay later or pay by bank transfer.",
          },
        ],
        tips: [
          "Upgrading mid-period credits your plan's unused days. Checkout shows the credit, and any excess adds extra days.",
          "You can move to a lower plan at any time, even if you use more than it allows. Features it doesn't include are locked and you can't add past its limits, but your existing data is kept. A paid plan switches down at the end of the period.",
          "Cancel subscription stops renewal. Keep my subscription undoes it first, and Withdraw change cancels a pending plan change.",
        ],
      },
      {
        heading: "Try or buy another product, or a bundle",
        steps: [
          {
            text: "On Choose a plan, the Other products section lists the products on offer to your account, with their plans. It shows only when there is something to see.",
          },
          {
            text: "Click Try free to take a product on trial, once per product. Nothing is charged. A product on its own trial runs for the trial days, then stops unless you buy it. Your other products carry on.",
          },
          {
            text: "Click Buy (or Move to, for a plan of a product you already have). You pay only the days left of your paid period, and your renewal date doesn't change. Buying is open once your plan is paid. An amount under ₱1.00 is waived, here and for bundles, add-ons and storage.",
          },
          {
            text: "The Bundles section lists plans of several products sold together for one price, with what the same plans cost apart. Click Add bundle to see the amount due and the next renewal, then Pay.",
          },
        ],
        tips: [
          "A bundle replaces your plans for its products and is billed as one line from the next renewal.",
          "A bundle that costs less than you pay now can be added mid-period if it lowers none of your plans. Nothing is charged, and unused paid time isn't refunded.",
          "In the Bundles section, click an app in a bundle to see its features.",
          "While you have a bundle, its products can't be changed or removed one by one. Contact support to leave it.",
          "A product on trial shows Free trial and its end date on Billing. It isn't in your next renewal amount until you buy it.",
          "Keeping only some products? During your free trial, click Remove at trial end on Billing for each one you don't want. You aren't charged for it, and Keep it undoes this before the trial ends. If you remove the first product, another takes its place at once, and Choose a plan then shows that product's plans.",
          "The Free Trial plan is never part of a paid subscription. A product still on it when you pay ends with your trial (at once if the trial is over) unless you buy it under Other products.",
        ],
      },
      {
        heading: "Renew your plan",
        steps: [
          {
            text: "In the last 7 days of a paid period, a banner counts down to the end date. Click Renew now, then Pay.",
          },
          {
            text: "To pay early, click Renew early on Billing. The new period starts when the current one ends, so no paid days are lost.",
          },
        ],
        tips: [
          "You can pay one period ahead. Renew early returns once that period starts.",
          "Renew early is only for plans without auto renew, which already pays the next period.",
        ],
      },
      {
        heading: "Paid twice? It becomes credit",
        body: [
          "If a period is paid twice, the extra payment is kept as account credit. It comes off your next billing cycle automatically.",
          "Billing shows your credit and the payment it came from. For a refund instead, contact support.",
        ],
      },
      {
        heading: "Fees, refunds and the Terms of Service",
        body: [
          "Confirming a plan means agreeing to the Terms of Service, including fees and automatic renewal (when you turn it on).",
          "Payments aren't refunded for unused time, features or storage unless we agree otherwise in writing or the law requires it.",
          "The Terms set out the grace period, read-only mode and the date a locked company's data may be deleted. Your dates are on the Billing page. Export anything you need first.",
        ],
      },
    ],
    related: [
      "storage-manager",
      "billing-read-only",
      "auto-renew",
      "close-account",
      "terms-of-service",
    ],
  },
  {
    id: "billing-read-only",
    title: "Overdue payment: read-only mode and suspension",
    audience: "admin",
    chapter: "Billing & storage",
    summary:
      "What an unpaid trial or period locks, who can still sign in, and how to restore access.",
    purpose: [
      "Read-only comes first and suspension later, so there is time to export your data or pay.",
    ],
    permission: "Billing:View",
    sections: [
      {
        heading: "When payment is overdue: read-only mode",
        body: [
          "If a trial ends or a payment isn't made, the company goes read-only. The Owner and Admins can view and export data; other members are locked out. A banner explains why. Paying or renewing restores access.",
          "While read-only, suspended or on hold, change buttons are hidden and records open in View mode. In My Portal nothing can be filed, edited, withdrawn, acknowledged or punched.",
          "The top bar keeps only the company switcher and light/dark toggle. Search, Help, Notifications, Company Settings and New company return when active.",
          "If the plan doesn't include HRMS, every HRMS page is locked, but Billing stays open.",
        ],
        warning:
          "A company left unpaid for a long time is eventually locked and its data archived. Renew before then.",
      },
      {
        heading: "If your company is suspended",
        body: [
          "A company that stays unpaid past the days we set is suspended. Nobody can use it, the Owner included, and exporting stops unless we allow backups. Export while it is read-only.",
          "Owners and billing admins see Pay now. Paying lifts a suspension for non-payment. If we suspended the account, the message says whether you pay or contact us. If we allow backups, Download backup opens Data Backup.",
          "Billing can show the status Suspended while you can still browse. The company is then read-only: you can view and export. It is fully locked when a suspended screen replaces the app.",
        ],
      },
    ],
    related: ["billing-plans", "auto-renew", "terms-of-service"],
  },
  {
    id: "auto-renew",
    title: "Auto renew: pay once, renew automatically",
    audience: "admin",
    chapter: "Billing & storage",
    summary:
      "Save a card or Maya so your plan renews without a manual payment.",
    purpose: [
      "Auto renew charges your saved card or Maya account each period, so the plan never lapses.",
    ],
    permission: "Billing:Manage",
    paths: ["/billing"],
    sections: [
      {
        heading: "Turn it on",
        steps: [
          {
            text: "Open Billing, then click Pay and renew automatically next to the amount due.",
            link: { label: "Billing", to: "/billing" },
          },
          {
            text: "Pay with a card or Maya and approve it if asked. The first payment turns auto renew on.",
          },
        ],
        tips: [
          "Card details go straight to PayMongo. We keep only the card type and last 4 digits.",
        ],
      },
      {
        heading: "What happens each period",
        body: [
          "We charge the same amount a manual renewal would cost, including your storage blocks and any discount. Your plan extends by one period.",
          "You're emailed before the charge and after it, with the amount and new end date.",
        ],
      },
      {
        heading: "If a charge fails",
        steps: [
          {
            text: "You get an email and a notice on Billing. PayMongo retries over the next few days, and your plan stays active meanwhile.",
          },
          {
            text: "Click Retry payment on Billing to charge your saved card or Maya again now.",
          },
        ],
        warning:
          "After repeated failures auto renew turns off and you're emailed. Pay by hand to keep your plan.",
      },
      {
        heading: "Change your card or Maya",
        steps: [
          {
            text: "Click Change card on Billing, enter the new card or choose Maya, and approve it if asked. Later charges use it.",
          },
        ],
      },
      {
        heading: "Turn it off",
        steps: [
          {
            text: "Click Turn off auto renew on Billing. Nothing more is charged, and your paid period runs to its end.",
          },
        ],
        tips: [
          "It also turns off if you cancel, switch billing cycle or choose a new plan to pay for.",
        ],
      },
    ],
    related: ["billing-plans"],
  },
  {
    id: "close-account",
    title: "Close my account",
    audience: "admin",
    chapter: "Billing & storage",
    summary: "How the owner asks to close the account, and what happens next.",
    purpose: [
      "Only the owner of the account can ask. Nothing is deleted straight away, and you can change your mind.",
    ],
    permission: "Billing:View",
    paths: ["/billing/close"],
    sections: [
      {
        heading: "Steps",
        steps: [
          {
            text: "Export what you need first: payroll reports, DTR and employee records are under Reports.",
          },
          {
            text: "Open Billing and click Close my account…, type your email and tick that you have exported your data. We email a confirmation link.",
            link: { label: "Close my account", to: "/billing/close" },
          },
          {
            text: "Open the link and press Confirm. Nothing happens until you do, and the link expires after a day.",
          },
          {
            text: 'You then have a few days to change your mind. Click Cancel the request on the Close my account page, or use "This wasn\'t me" in the first email.',
          },
          {
            text: "Our team reviews the request. Once approved, your account becomes read-only and we email the date your company records are removed. You can view and export until then.",
          },
        ],
        tips: [
          "If you pay for a plan again before the removal date, your account is restored.",
        ],
        warning:
          "After the removal date, company records leave the live system. Records the law requires us to keep stay in a read-only archive, per the Terms. Fees paid aren't refunded.",
      },
    ],
    related: ["billing-plans", "terms-of-service"],
  },
  {
    id: "transfer-ownership",
    title: "Transfer account ownership",
    audience: "admin",
    chapter: "Billing & storage",
    summary:
      "Hand the whole account to another user. They accept by email, and you stay on as an Admin.",
    purpose: [
      "Only the owner can do this. The new owner takes over every company, the plan, billing history, payments, credit and storage.",
    ],
    permission: "Billing:View",
    paths: ["/billing/transfer-ownership"],
    sections: [
      {
        heading: "Steps",
        steps: [
          {
            text: "Open Billing and click Transfer ownership….",
            link: {
              label: "Transfer ownership",
              to: "/billing/transfer-ownership",
            },
          },
          {
            text: "Choose the new owner. The list shows active users of your companies who don't already own an account.",
          },
          {
            text: "Type your email, tick that you understand, and click Send the offer. We email the new owner.",
          },
          {
            text: "They click Accept in the email within 7 days. Nothing changes until they do.",
          },
          {
            text: "They sign in again to see Billing. You stay an Admin in every company, and they can change your role later.",
          },
        ],
        tips: [
          "Changed your mind? Click Withdraw the offer on the same page before they accept.",
          "The owner left and can't do this? Contact support: we can transfer the account.",
        ],
        warning:
          "Auto renew turns off, because it charges your saved card. The new owner turns it on with their next payment.",
      },
    ],
    related: ["billing-plans", "auto-renew", "close-account"],
  },
  {
    id: "extra-companies",
    title: "Extra companies",
    audience: "admin",
    chapter: "Billing & storage",
    summary: "Add another company to your account.",
    purpose: [
      "We set how many companies your account includes, usually one. Each extra company is an add-on, bought by quantity, so the plan you choose never limits how many companies you can run.",
    ],
    permission: ["Billing:View", "Billing:Manage"],
    paths: ["/billing"],
    sections: [
      {
        heading: "Buy extra companies",
        steps: [
          {
            text: "Open Subscription › Billing, go to Add-ons and click Add an add-on.",
            link: { label: "Billing", to: "/billing" },
          },
          {
            text: "Choose Extra companies, enter how many and click Pay. If it is billed on every renewal, you pay only for the days left in your period and it is added to your renewals. If it is paid once, you pay the full price now and nothing is added to renewals.",
          },
          {
            text: "Buying more later adds to what you have, at the price you already pay for each.",
          },
        ],
        tips: [
          "Don’t see Extra companies? Contact us and we'll add the company to your account.",
        ],
      },
      {
        heading: "Reduce them",
        steps: [
          {
            text: "On the Extra companies row click Change how many, enter the lower number and Save. It applies from the end of the period you’ve paid for. Keep them cancels it.",
          },
        ],
        warning:
          "You can’t go below the companies you own: close or move companies first. Extra companies paid once stay with your subscription and can’t be reduced here.",
      },
    ],
    related: ["billing-plans", "storage-manager"],
  },
  {
    id: "storage-manager",
    title: "Storage: usage, add-ons and cleaning up files",
    audience: "admin",
    chapter: "Billing & storage",
    summary:
      "See file storage use, add more, and delete files you no longer need.",
    purpose: [
      "All your companies share your plan's capacity plus any added blocks. Photos, logos and attached files all count. A banner warns as it fills, and new uploads are blocked when full.",
    ],
    permission: ["Storage:View", "Storage:Manage"],
    paths: ["/billing/storage"],
    sections: [
      {
        heading: "See what is using it",
        steps: [
          {
            text: "Open Subscription › Storage. The gauge shows used and total storage, split into plan storage and add-ons.",
            link: { label: "Storage", to: "/billing/storage" },
          },
          {
            text: "Used by company shows each company's share. Switch to a company to clean it up.",
          },
          {
            text: "Open a category in the table to see the years its files were stored in.",
          },
        ],
      },
      {
        heading: "Add or reduce storage",
        steps: [
          {
            text: "Click Add storage, choose the number of blocks and Pay. You pay only for the days left in your billing period; renewals bill the blocks with your plan.",
          },
          {
            text: "Click Reduce to keep fewer blocks from the end of the period. Keep these blocks cancels a pending reduction.",
          },
        ],
        warning:
          "If you'd be over the reduced storage, free up space before the renewal date or uploads will be blocked.",
      },
      {
        heading: "Find, view or download a file",
        steps: [
          {
            text: "Click View files on a category, then search by file name or record, such as an employee or a bill number.",
          },
          {
            text: "Click the eye to open a file, or the arrow to download it.",
          },
        ],
        tips: [
          "Opening a file also needs access to the screen it comes from, and confidential employees' files need that clearance.",
        ],
      },
      {
        heading: "Delete files you no longer need",
        steps: [
          {
            text: "Click View files on a category, or Delete on a year to clear all of it. Tick files and click Delete selected.",
          },
          {
            text: "Confirm. Only the files are deleted; the application or employee record stays.",
          },
        ],
        tips: [
          "Unused files belong to no record, such as an upload whose form was never saved.",
          "Files on a decided record, such as an approved application, are tagged Decided record. Deleting them needs the confirmation word.",
          "Without the Manage permission you can see usage but not delete.",
        ],
        warning: "Deleted files can't be recovered.",
      },
    ],
  },
];
