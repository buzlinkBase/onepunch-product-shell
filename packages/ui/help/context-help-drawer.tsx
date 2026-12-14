import { useState } from "react";
import { Drawer } from "antd";
import { Button } from "../components/button/button";
import { BookOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { HelpArticleView } from "./help-article-view";
import type { HelpArticle, HelpAudienceTab } from "./help-article.model";
import { articleForPath } from "./help-registry";

interface Props {
  open: boolean;
  onClose: () => void;
  /** The guides this reader may see (already filtered). */
  articles: HelpArticle[];
  audiences: readonly HelpAudienceTab[];
  /** Shown when the screen has no guide of its own. */
  defaultArticleId?: string;
}

/**
 * The header ? button's drawer: the guide for the screen you're on (or the welcome guide when
 * there isn't one), with a way into the full Help Center.
 */
export function ContextHelpDrawer({
  open,
  onClose,
  articles,
  audiences,
  defaultArticleId = "welcome",
}: Props) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  // A guide opened from "Read next" replaces the screen's own until the drawer closes.
  const [openedId, setOpenedId] = useState<string | null>(null);

  const forScreen =
    articleForPath(articles, pathname) ??
    articles.find((a) => a.id === defaultArticleId);
  const article =
    (openedId && articles.find((a) => a.id === openedId)) || forScreen;
  const related = (article?.related ?? [])
    .map((id) => articles.find((a) => a.id === id))
    .filter((a): a is HelpArticle => !!a);

  const close = () => {
    setOpenedId(null);
    onClose();
  };

  return (
    <Drawer
      title="Help"
      open={open}
      onClose={close}
      width="min(560px, 100vw)"
      extra={
        <Button
          icon={<BookOutlined />}
          onClick={() => {
            close();
            navigate({ to: article ? `/help/${article.id}` : "/help" });
          }}
        >
          Open Help Center
        </Button>
      }
    >
      {article && (
        <HelpArticleView
          article={article}
          audiences={audiences}
          related={related}
          onOpenArticle={setOpenedId}
          onNavigate={close}
        />
      )}
    </Drawer>
  );
}
