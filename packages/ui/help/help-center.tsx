import { useState, type ReactNode } from "react";
import { Card, Empty, Input, Typography } from "antd";
import { SectionNav } from "../components/section-nav/section-nav";
import { useIsMobile } from "../hooks/use-is-mobile";
import { SupportContact } from "../components/support-contact/support-contact";
import { SearchOutlined } from "@ant-design/icons";
import { useNavigate, useParams } from "@tanstack/react-router";
import { HelpArticleView } from "./help-article-view";
import type {
  HelpArticle,
  HelpAudience,
  HelpAudienceTab,
} from "./help-article.model";
import { chaptersFor, searchArticles } from "./help-registry";

const { Text } = Typography;

interface Props {
  /** The guides this reader may see (already filtered). */
  articles: HelpArticle[];
  /** The app's tabs, in order. */
  audiences: readonly HelpAudienceTab[];
  /** The page heading, e.g. the app's PageTitle. */
  title: ReactNode;
  /** Opened when no guide is named in the address. */
  defaultArticleId?: string;
}

/**
 * The user manual: guides by audience (Getting Started, Owner & Admin, HR & Payroll,
 * Approvers, Employees), searchable, showing only what the reader's role can use.
 */
export function HelpCenter({
  articles,
  audiences,
  title,
  defaultArticleId = "welcome",
}: Props) {
  const navigate = useNavigate();
  const params = useParams({ strict: false }) as { articleId?: string };
  const [query, setQuery] = useState("");
  const isMobile = useIsMobile();

  const current =
    articles.find((a) => a.id === params.articleId) ??
    articles.find((a) => a.id === defaultArticleId) ??
    articles[0];
  const [tab, setTab] = useState<HelpAudience>(
    current?.audience ?? audiences[0]?.key ?? "",
  );

  const openArticle = (id: string) => {
    setQuery("");
    const next = articles.find((a) => a.id === id);
    if (next) setTab(next.audience);
    navigate({ to: `/help/${id}` });
  };

  const tabs = audiences.filter((audience) =>
    articles.some((a) => a.audience === audience.key),
  );
  const activeAudience = tabs.some((audience) => audience.key === tab)
    ? tab
    : (tabs[0]?.key ?? tab);
  const related = (article: HelpArticle) =>
    (article.related ?? [])
      .map((id) => articles.find((a) => a.id === id))
      .filter((a): a is HelpArticle => !!a);

  const articleLink = (article: HelpArticle) => (
    <li key={article.id}>
      <Typography.Link
        onClick={() => openArticle(article.id)}
        className={
          article.id === current?.id
            ? "font-semibold"
            : "text-(--ant-color-text)!"
        }
      >
        {article.title}
      </Typography.Link>
    </li>
  );

  const results = query.trim() ? searchArticles(articles, query) : null;

  return (
    <div className="content-page">
      <div className="page-toolbar">
        <div className="page-toolbar-row">
          <div>{title}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-4">
          {tabs.length > 1 && (
            <SectionNav
              stacked
              groups={[
                {
                  title: "Guides for",
                  items: tabs.map(({ key, label }) => ({ key, label })),
                },
              ]}
              active={activeAudience}
              onChange={(key) => {
                setQuery("");
                setTab(key as HelpAudience);
              }}
              isMobile={isMobile}
            />
          )}
          <Card size="small" className="h-fit">
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search the guides…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mb-3"
            />
            {results ? (
              results.length > 0 ? (
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {results.map(articleLink)}
                </ul>
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No guides match your search"
                />
              )
            ) : (
              <div className="flex flex-col gap-3">
                {chaptersFor(articles, activeAudience).map(
                  ({ chapter, articles: list }) => (
                    <div key={chapter}>
                      <Text
                        type="secondary"
                        className="text-xs font-semibold uppercase"
                      >
                        {chapter}
                      </Text>
                      <ul className="m-0 mt-1 flex list-none flex-col gap-1.5 p-0">
                        {list.map(articleLink)}
                      </ul>
                    </div>
                  ),
                )}
              </div>
            )}
          </Card>
          <SupportContact description="Can't find the answer? Use the chat bubble, or reach us here." />
        </div>

        <Card>
          {current ? (
            <HelpArticleView
              article={current}
              audiences={audiences}
              related={related(current)}
              onOpenArticle={openArticle}
            />
          ) : (
            <Empty description="No guides available for your role yet" />
          )}
        </Card>
      </div>
    </div>
  );
}
