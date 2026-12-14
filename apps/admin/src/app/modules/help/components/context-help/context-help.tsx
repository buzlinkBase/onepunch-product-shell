import { useState } from "react";
import { Tooltip } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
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
        <Button
          type="text"
          icon={<QuestionCircleOutlined />}
          aria-label="Help"
          onClick={() => setOpen(true)}
        />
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
