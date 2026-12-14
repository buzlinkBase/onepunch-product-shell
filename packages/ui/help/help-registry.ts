import type {
  HelpArticle,
  HelpAudience,
  OptInGated,
} from "./help-article.model";

/** Whether the company has an industry feature (e.g. cash bond for security agencies). */
export type IndustryFeatureCheck = (feature: string) => boolean;

function withIndustryFeatures<T extends { industryFeature?: string }>(
  items: readonly T[],
  has: IndustryFeatureCheck,
): T[] {
  return items.filter(
    (item) => !item.industryFeature || has(item.industryFeature),
  );
}

/** Whether the signed-in user holds any of these permission codes. */
export type PermissionCheck = (...codes: string[]) => boolean;

/** Whether the company has an opt-in feature switched on. */
export type FeatureCheck = (feature: string) => boolean;

/** Keeps the items with no opt-in feature, or one the company has. */
function withOptInFeatures<T extends OptInGated>(
  items: readonly T[],
  hasFeature: FeatureCheck,
): T[] {
  return items.filter((item) => !item.feature || hasFeature(item.feature));
}

/**
 * The guides this person may see: untagged ones, and ones whose permission they hold -- minus
 * the guides, sections and steps about an opt-in feature the company doesn't have.
 */
export function visibleArticles(
  articles: HelpArticle[],
  hasAnyPermission: PermissionCheck,
  hasFeature: FeatureCheck = () => true,
): HelpArticle[] {
  return withOptInFeatures(articles, hasFeature)
    .filter((article) => {
      if (!article.permission) return true;
      const codes = Array.isArray(article.permission)
        ? article.permission
        : [article.permission];
      return hasAnyPermission(...codes);
    })
    .map((article) => ({
      ...article,
      sections: withOptInFeatures(article.sections, hasFeature).map(
        (section) =>
          section.steps
            ? {
                ...section,
                steps: withOptInFeatures(section.steps, hasFeature),
              }
            : section,
      ),
    }));
}

/**
 * The guides with every guide, section and step about an industry feature the company doesn't
 * have left out -- e.g. cash bond outside security agencies.
 */
export function articlesForIndustry(
  articles: HelpArticle[],
  has: IndustryFeatureCheck,
): HelpArticle[] {
  return withIndustryFeatures(articles, has).map((article) => ({
    ...article,
    sections: withIndustryFeatures(article.sections, has).map((section) =>
      section.steps
        ? { ...section, steps: withIndustryFeatures(section.steps, has) }
        : section,
    ),
  }));
}

const matchesPath = (pathname: string, path: string) =>
  pathname === path || pathname.startsWith(`${path}/`);

/** The guide for the screen at `pathname`: the one naming the most specific matching path. */
export function articleForPath(
  articles: HelpArticle[],
  pathname: string,
): HelpArticle | undefined {
  let best: { article: HelpArticle; length: number } | undefined;
  for (const article of articles) {
    for (const path of article.paths ?? []) {
      if (matchesPath(pathname, path) && path.length > (best?.length ?? -1)) {
        best = { article, length: path.length };
      }
    }
  }
  return best?.article;
}

function searchableText(article: HelpArticle): string {
  return [
    article.title,
    article.chapter,
    article.summary,
    ...(article.purpose ?? []),
    ...article.sections.flatMap((section) => [
      section.heading,
      ...(section.body ?? []),
      ...(section.steps ?? []).map((step) => step.text),
      ...(section.tips ?? []),
      section.warning ?? "",
      section.example?.title ?? "",
      section.example?.note ?? "",
      ...(section.example?.lines ?? []),
      ...(section.example?.table?.rows.flat() ?? []),
    ]),
  ]
    .join(" ")
    .toLowerCase();
}

/** Guides containing every word of the query, title matches first. */
export function searchArticles(
  articles: HelpArticle[],
  query: string,
): HelpArticle[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return articles;
  const matches = articles.filter((article) => {
    const text = searchableText(article);
    return words.every((word) => text.includes(word));
  });
  const inTitle = (article: HelpArticle) =>
    words.some((word) => article.title.toLowerCase().includes(word)) ? 0 : 1;
  return [...matches].sort((a, b) => inTitle(a) - inTitle(b));
}

/** A tab's guides grouped by chapter, in the order they're written. */
export function chaptersFor(
  articles: HelpArticle[],
  audience: HelpAudience,
): { chapter: string; articles: HelpArticle[] }[] {
  const chapters = new Map<string, HelpArticle[]>();
  for (const article of articles.filter((a) => a.audience === audience)) {
    chapters.set(article.chapter, [
      ...(chapters.get(article.chapter) ?? []),
      article,
    ]);
  }
  return [...chapters].map(([chapter, list]) => ({
    chapter,
    articles: list,
  }));
}
