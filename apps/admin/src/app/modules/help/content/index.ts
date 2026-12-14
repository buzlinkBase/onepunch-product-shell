import type { HelpArticle } from "@onepunch/ui/help/help-article.model";
import { AUTO_RENEW_OFFERED } from "@onepunch/core/subscription/constants/auto-renew-offer.const";
import { GETTING_STARTED_ARTICLES } from "./getting-started";
import { ADMIN_ARTICLES } from "./admin";

// Guides for features that aren't offered right now; they and links to them are left out.
const UNOFFERED: string[] = AUTO_RENEW_OFFERED ? [] : ["auto-renew"];

/** Every guide in the Admin app's Help Center, in reading order within each tab. */
export const HELP_ARTICLES: HelpArticle[] = [
  ...GETTING_STARTED_ARTICLES,
  ...ADMIN_ARTICLES,
]
  .filter((article) => !UNOFFERED.includes(article.id))
  .map((article) => ({
    ...article,
    related: article.related?.filter((id) => !UNOFFERED.includes(id)),
  }));
