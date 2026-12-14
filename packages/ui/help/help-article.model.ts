/** Who a guide is written for -- also the Help Center's tabs. Each app lists its own (see HelpAudienceTab). */
export type HelpAudience = string;

/** One tab of the Help Center, in the order shown. */
export interface HelpAudienceTab {
  key: HelpAudience;
  label: string;
}

export interface HelpLink {
  label: string;
  /** An app route, e.g. "/setup/employee". */
  to: string;
}

/** Left out for a company without this industry feature (industry-features.const.ts). */
export interface IndustryGated {
  industryFeature?: string;
}

/** Left out until the company has this opt-in feature (OPT_IN_FEATURE_KEYS) switched on. */
export interface OptInGated {
  feature?: string;
}

export interface HelpStep extends IndustryGated, OptInGated {
  text: string;
  link?: HelpLink;
}

/** A worked sample: a scenario or calculation in lines, and/or a small table. */
export interface HelpExample {
  title: string;
  note?: string;
  lines?: string[];
  table?: { columns: string[]; rows: string[][] };
}

export interface HelpSection extends IndustryGated, OptInGated {
  heading: string;
  body?: string[];
  steps?: HelpStep[];
  tips?: string[];
  warning?: string;
  example?: HelpExample;
}

export interface HelpArticle extends IndustryGated, OptInGated {
  id: string;
  title: string;
  audience: HelpAudience;
  /** Groups guides within a tab, e.g. "Company setup". */
  chapter: string;
  summary: string;
  /** "What it's for": why the feature exists, who uses it and when. */
  purpose?: string[];
  /** Any-of, like the sidebar: the guide shows only to someone holding one of these. */
  permission?: string | string[];
  /** Screens this guide explains -- the ? button on them opens it. */
  paths?: string[];
  sections: HelpSection[];
  /** Ids of guides to read next. */
  related?: string[];
}
