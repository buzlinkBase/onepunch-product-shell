import { Button, Card } from "antd";
import { useNavigate } from "@tanstack/react-router";
import { useCommandPaletteStore } from "@/app/layouts/main-layout/command-palette/command-palette.store";
import { useVisibleNav } from "@/app/layouts/main-layout/use-visible-nav";
import { HOME_LABEL } from "../../constants/label.const";
import { pickShortcuts } from "../../utils/pick-shortcuts";

/** A few pages this person is likely to want; the page search covers the rest. */
export function QuickLinks() {
  const navigate = useNavigate();
  const groups = useVisibleNav();
  const openSearch = useCommandPaletteStore((s) => s.setOpen);
  const links = pickShortcuts(groups.flatMap((group) => group.items));

  return (
    <Card
      title={HOME_LABEL.SHORTCUTS}
      size="small"
      extra={
        <Button type="link" onClick={() => openSearch(true)}>
          {HOME_LABEL.ALL_PAGES}
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {links.map((link) => (
          <button
            key={link.path}
            type="button"
            onClick={() => navigate({ to: link.path })}
            className="flex min-w-0 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent p-2 text-left transition-colors hover:bg-(--bg-hover) md:gap-3 md:p-3"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--primary-soft) text-(--primary)">
              {link.icon}
            </span>
            <span className="min-w-0 truncate text-sm font-medium text-(--text-heading)">
              {link.label}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}
