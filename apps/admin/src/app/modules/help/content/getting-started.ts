import type { HelpArticle } from "@onepunch/ui/help/help-article.model";

/** Getting started with the Admin app: signing in, your account, the agreement. */
export const GETTING_STARTED_ARTICLES: HelpArticle[] = [
  {
    id: "welcome",
    title: "Welcome to One Punch Admin",
    audience: "start",
    chapter: "Start here",
    summary:
      "What the Admin app is for and how it fits with the other One Punch apps.",
    purpose: [
      "Your One Punch account, your company and its subscription are shared by every One Punch app, so they're managed here, once. Each app (HRIS, and others to come) keeps only what's its own.",
    ],
    sections: [
      {
        heading: "What you do here",
        steps: [
          { text: "Sign in, and choose or create a company." },
          {
            text: "Company: its name, contact details, address, registration, TIN, classification and currency.",
            link: { label: "Company", to: "/company" },
          },
          {
            text: "Organization: branches, departments, sections, positions and project sites.",
            link: { label: "Branches", to: "/organization/branches" },
          },
          {
            text: "Users & Access: users, invitations, roles, permissions and the audit trail.",
            link: { label: "Users", to: "/security/users" },
          },
          {
            text: "Subscription: your plan, payments, closing the account and transferring ownership.",
            link: { label: "Billing", to: "/billing" },
          },
        ],
      },
      {
        heading: "Your Home page",
        steps: [
          {
            text: "The figures at the top show your users, roles, organization units and storage. Click one to open its page.",
          },
          {
            text: "Shortcuts opens common pages. To find any other page, click All pages or press Ctrl+K and type its name. Click the star beside a page to pin it to the top of that list, above the pages you opened recently. Recent activity shows the latest entries of the audit trail.",
          },
          {
            text: "Subscription shows your plan, when it renews or the trial ends, and the apps it includes. Click an app to open it.",
          },
          {
            text: "Company profile shows how much of the company's details are filled in and what's still missing.",
            link: { label: "Company", to: "/company" },
          },
        ],
        tips: ["You only see the figures and shortcuts your role allows."],
      },
      {
        heading: "Move between the apps",
        steps: [
          {
            text: "Click Apps in the header and pick the app. You stay signed in.",
          },
        ],
        tips: [
          "Signing out of one app signs you out of all of them on this browser.",
        ],
      },
    ],
    related: ["sign-in", "company-details", "organization"],
  },
  {
    id: "my-profile",
    title: "Your name, phone, password and signature",
    audience: "start",
    chapter: "Your account",
    summary:
      "Update your details, password and signature, for every One Punch app at once.",
    paths: ["/profile"],
    sections: [
      {
        heading: "Change your password",
        steps: [
          {
            text: "Open My Profile.",
            link: { label: "My Profile", to: "/profile" },
          },
          {
            text: "Under Change Password, enter your current password, then the new password twice, and click Change Password.",
          },
        ],
        tips: [
          "Changing your password signs you out on every other device. Resetting a forgotten password signs you out everywhere.",
          'If you signed up with Google and never set a password, click "Don\'t have a password yet?".',
        ],
      },
      {
        heading: "Profile details",
        steps: [
          {
            text: "Under Profile details, edit your Full Name or Phone Number and click Save Changes.",
          },
        ],
      },
      {
        heading: "Your signature",
        steps: [
          {
            text: "Under My signature, click Add signature.",
          },
          {
            text: "Draw it with a mouse, finger or pen, or click Upload a picture and choose a photo of it in dark ink on white paper. Then click Save.",
          },
        ],
        tips: [
          "You have one signature for every One Punch app and every company you belong to. It is only put on a document or a client bill when you sign it yourself.",
          "Changing or removing it doesn't change what you already signed.",
          "Support staff signed in to help you can't change it or sign with it.",
        ],
      },
    ],
    related: ["sign-in"],
  },
  {
    id: "sign-in",
    title: "Signing in, passwords and switching company",
    audience: "start",
    chapter: "Start here",
    summary: "Sign in, reset a forgotten password and switch companies.",
    sections: [
      {
        heading: "Sign in",
        steps: [
          {
            text: "Enter your email and password and click Sign In, or click Continue with Google if your account uses Google.",
          },
          {
            text: "If you belong to more than one company, choose one.",
          },
        ],
        tips: [
          "After 5 wrong passwords your account is locked for 5 minutes.",
          'If you see "Too many requests. Please wait … seconds", wait for the time shown.',
        ],
      },
      {
        heading: "Forgot your password",
        steps: [
          {
            text: "On the sign-in page, click Forgot password?, enter your email and submit.",
          },
          {
            text: "Open the emailed link, enter a new password twice and save.",
          },
        ],
        warning:
          "A reset link works once and expires. If it fails, request a new one.",
      },
      {
        heading: "Switch company",
        steps: [
          {
            text: "Click the company icon in the top bar and pick a company. Company data stays separate, and the screens reload for that company.",
          },
          {
            text: "Each browser tab keeps its own company. Switching in one tab doesn't change your other open tabs, so you can work in two companies side by side. New tabs open in the company you chose last.",
          },
          {
            text: "The grid icon (Switch app) opens the other app in the company you're working in.",
          },
          {
            text: "If you lose access to a company while a tab is open, that tab reloads in another of your companies and says why. Unsaved changes on that page are never sent to the other company.",
          },
        ],
      },
    ],
    related: ["my-profile", "accept-invitation"],
  },
  {
    id: "accept-invitation",
    title: "Accepting an invitation",
    audience: "start",
    chapter: "Start here",
    summary: "Create your account or join a company from the invitation email.",
    purpose: [
      "Accounts are by invitation. Your company invites you to join it with a role, or One Punch invites you to open your own account and set up a company.",
    ],
    sections: [
      {
        heading: "Steps",
        steps: [
          {
            text: "Open the invitation email and click the link.",
          },
          {
            text: "If you're new, enter your name and a password: at least 8 characters, with upper and lower case letters, a number and a special character.",
          },
          {
            text: "If you already have an account, sign in with the invited email. The invitation is accepted automatically.",
          },
        ],
        tips: [
          "Links last 7 days. If yours expired, ask whoever invited you to send a new one.",
          'If you see "Wrong account", sign out and use the invited email.',
        ],
      },
      {
        heading: "If One Punch invited you to open an account",
        steps: [
          {
            text: "Open the link, enter your name and a password or continue with Google, then set up your company. Choose the apps to start with. If One Punch already chose them for you, they're shown selected and can't be changed there.",
          },
          {
            text: "The invitation says how many companies you can create.",
          },
          {
            text: "If you already have an account, click Add to my account, then sign in.",
          },
        ],
      },
      {
        heading: 'If you see "Contact us to add a company"',
        body: [
          "Your account can't create a company, or has reached its number. Being invited to someone's company doesn't let you create your own. Contact us, then click Check again once we've added it.",
        ],
      },
    ],
    related: ["sign-in"],
  },
  {
    id: "terms-of-service",
    title: "Terms of Service and your company's responsibilities",
    audience: "start",
    chapter: "Start here",
    summary:
      "What you agree to, how updates are accepted and what your company answers for.",
    purpose: [
      "The agreement between your company and One Punch HRIS. It and its agreement boxes apply once One Punch HRIS has put the Terms in effect. Until then you won't see them.",
    ],
    sections: [
      {
        heading: "Agreeing to the Terms",
        steps: [
          {
            text: "When you open an owner account, tick I have read and agree to the Terms of Service. Google stays disabled until you do.",
          },
          {
            text: "When you set up a company, the owner ticks the box on behalf of the company. Acceptance is recorded for the company as soon as it is ready.",
          },
          {
            text: "Read the Terms any time from the top-right menu (Terms of Service) or the link under the sign-in page.",
            link: { label: "Terms of Service", to: "/terms" },
          },
        ],
      },
      {
        heading: "When the Terms are updated",
        body: [
          "Owners and admins see a new version with a summary of what changed, within a few minutes or when they return to the tab. Other users aren't asked.",
          "Tick the box and click Accept on behalf of the company. Until then the Terms stay on screen.",
          "Each acceptance records the version, person, date and time, and where it came from.",
        ],
      },
      {
        heading: "What your company is responsible for",
        body: [
          "Your company is the employer: it decides its pay rules and follows labor, tax and contribution laws. The system computes what you configure, e.g. Additive overtime pays exactly that.",
          "Your pay rules, rate multipliers, statutory tables, leave rules, every other setting and the payroll they produce. Review each DTR and payroll before releasing pay or filing with the government.",
          "Settings that differ from DOLE standards are recorded. See the guide Settings that differ from DOLE standards.",
          "Your employees' personal data: your company is the Personal Information Controller under the Data Privacy Act, and One Punch HRIS processes the data for you.",
        ],
      },
    ],
    related: ["billing-plans"],
  },
];
