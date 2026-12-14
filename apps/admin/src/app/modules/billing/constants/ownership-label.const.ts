export const OWNERSHIP_LABEL = {
  CARD_TITLE: "Transfer ownership",
  CARD_TEXT:
    "Hand this account to another user, such as a partner or the person who now runs billing. You stay on as an Admin.",
  CARD_BUTTON: "Transfer ownership…",
  PAGE_TITLE: "Transfer ownership",
  PAGE_SUBTITLE:
    "Hand the whole account to another user. They accept from an email, and nothing changes until they do.",
  OWNERS_ONLY:
    "Only the owner of the account can hand it over. Ask the account owner to do this.",
  WHAT_MOVES_TITLE: "What changes hands",
  WHAT_MOVES: [
    "Every company in this account, its plan, billing history, payments, credit and storage.",
    "The new owner manages billing and can close the account. You stay on as an Admin, and they can change that later.",
    "Auto renew turns off: it charges your saved card. The new owner can turn it on with their next payment.",
    "The new owner gets an email and must accept within 7 days. Until then, nothing changes and you can withdraw the offer.",
  ],
  CHOOSE_TITLE: "Choose the new owner",
  NEW_OWNER: "New owner",
  NEW_OWNER_PLACEHOLDER: "Choose an active user of your companies",
  NO_CANDIDATES:
    "No one can take over yet. The new owner must be an active user of one of your companies, with an email on file, who doesn't own an account of their own.",
  CONFIRM_EMAIL: "Type your email to confirm",
  UNDERSTOOD:
    "I understand the whole account, its plan and billing go to the new owner.",
  SUBMIT: "Send the offer",
  EMAIL_MISMATCH: "That isn't the email you signed in with.",
  REQUESTED: "Offer sent. The new owner has 7 days to accept from their email.",
  PENDING_TITLE: "Waiting for {name} to accept",
  PENDING_TEXT:
    "We emailed {email}. The offer works until {date}. You're still the owner until they accept.",
  WITHDRAW: "Withdraw the offer",
  WITHDRAWN: "The offer was withdrawn. Nothing was changed.",
  BACK: "Back to billing",
  LINK_TITLE: "Become the owner of this account?",
  LINK_TEXT:
    "{from} asked to hand you their One Punch HRIS account: {companies}. You'll take over the plan, billing and payments, and they stay on as an Admin.",
  LINK_PLAN: "Plan: {plan}. The offer works until {date}.",
  LINK_ACCEPT: "Accept and become the owner",
  LINK_DECLINE: "Decline",
  LINK_DECLINE_TITLE: "Decline the offer?",
  LINK_DECLINE_TEXT: "The account stays with {from}. We'll let them know.",
  LINK_ACCEPTED:
    "You're now the owner. Sign in again to see Billing and everything the owner can do.",
  LINK_DECLINED: "Done. You declined, and the account stays as it was.",
  LINK_INVALID:
    "This link isn't valid any more. It may have been used or withdrawn, or it expired. Ask the account owner to send a new offer.",
  LINK_MISSING: "This link is incomplete.",
  GO_TO_SIGN_IN: "Go to sign in",
} as const;
