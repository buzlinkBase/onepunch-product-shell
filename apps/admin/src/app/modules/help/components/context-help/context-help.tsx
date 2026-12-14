import { useState } from "react";
import { Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import { ContextHelpDrawer } from "@onepunch/ui/help/context-help-drawer";
import { useHelpArticles } from "../../hooks/use-help-articles";
import { HELP_AUDIENCES } from "../../constants/help-audiences.const";

/** The header's ? button: the guide for the screen you're on, with a way into the Help Center. */
export function ContextHelp() {
  const [open, setOpen] = useState(false);
  const articles = useHelpArticles();
  return (
    <>
      <Tooltip title="Help for this screen">
        <button
          type="button"
          className="header-collapse-trigger max-md:hidden!"
          aria-label="Help"
          onClick={() => setOpen(true)}
        >
          <QuestionCircleOutlined />
        </button>
      </Tooltip>
      <ContextHelpDrawer
        open={open}
        onClose={() => setOpen(false)}
        articles={articles}
        audiences={HELP_AUDIENCES}
      />
    </>
  );
}
