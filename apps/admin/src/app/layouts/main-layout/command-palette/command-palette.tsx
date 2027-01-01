import { Fragment, useEffect, useMemo, useState } from "react";
import { Input, Modal } from "antd";
import { SearchOutlined, StarFilled, StarOutlined } from "@ant-design/icons";
import { useNavigate } from "@tanstack/react-router";
import type { AdminNavGroup } from "../navigation";
import { useCommandPaletteStore } from "./command-palette.store";
import {
  browsePalettePages,
  collectPalettePages,
  searchPalettePages,
} from "./palette-search";
import { useNavShortcuts } from "./use-nav-shortcuts";

const optionId = (index: number) => `command-palette-option-${index}`;

interface CommandPaletteProps {
  /** The menu as this person may see it, so results never offer a page they can't open. */
  groups: AdminNavGroup[];
}

/** Ctrl/Cmd+K: find any menu page by name and go to it. Opens on pinned and recent pages. */
export function CommandPalette({ groups }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { open, setOpen, toggle } = useCommandPaletteStore();
  const [query, setQuery] = useState("");
  const [activeIndex, setActive] = useState(0);
  const { pinned, recent, currentPath, togglePin } = useNavShortcuts();

  const pages = useMemo(() => collectPalettePages(groups), [groups]);
  const browsing = query.trim() === "";
  const results = useMemo(
    () =>
      browsing
        ? browsePalettePages(pages, { pinned, recent, currentPath })
        : searchPalettePages(pages, query),
    [browsing, pages, query, pinned, recent, currentPath],
  );
  // Unpinning can shorten the list under the highlighted row.
  const active = Math.max(0, Math.min(activeIndex, results.length - 1));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle]);

  // Start fresh each time it closes (adjusting state during render, not in an effect).
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) {
      setQuery("");
      setActive(0);
    }
  }

  const choose = (path: string | undefined) => {
    if (!path) return;
    setOpen(false);
    void navigate({ to: path });
  };

  const moveTo = (index: number) => {
    if (index < 0 || index >= results.length) return;
    setActive(index);
    document
      .getElementById(optionId(index))
      ?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      moveTo(active + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveTo(active - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]?.path);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={() => setOpen(false)}
      footer={null}
      closable={false}
      destroyOnHidden
      width={560}
      title={null}
    >
      <Input
        autoFocus
        size="large"
        variant="borderless"
        prefix={<SearchOutlined />}
        placeholder="Search pages…"
        role="combobox"
        aria-label="Search pages"
        aria-expanded
        aria-controls="command-palette-results"
        aria-activedescendant={results.length ? optionId(active) : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={handleKeyDown}
      />
      <ul
        id="command-palette-results"
        role="listbox"
        aria-label="Pages"
        className="m-0 mt-2 max-h-80 list-none overflow-y-auto p-0"
      >
        {results.length === 0 && (
          <li
            role="presentation"
            className="px-3 py-6 text-center text-(--text-secondary)"
          >
            No pages found
          </li>
        )}
        {results.map((page, index) => (
          <Fragment key={`${page.group}:${page.path}`}>
            {browsing && page.group !== results[index - 1]?.group && (
              <li
                role="presentation"
                className="px-3 pb-1 pt-3 text-xs font-medium text-(--text-muted)"
              >
                {page.group}
              </li>
            )}
            <li
              id={optionId(index)}
              role="option"
              aria-selected={index === active}
              onMouseMove={() => setActive(index)}
              onClick={() => choose(page.path)}
              className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 ${index === active ? "bg-(--bg-hover)" : ""}`}
            >
              <span className="text-(--primary)">{page.icon}</span>
              <span className="min-w-0 flex-1 truncate text-sm text-(--text-heading)">
                {page.label}
              </span>
              {!browsing && (
                <span className="text-xs text-(--text-muted)">
                  {page.group}
                </span>
              )}
              <button
                type="button"
                aria-label={`${pinned.includes(page.path) ? "Unpin" : "Pin"} ${page.label}`}
                // Keeps the cursor in the search box.
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  togglePin(page.path);
                }}
                className="cursor-pointer border-0 bg-transparent p-1 text-(--text-muted) hover:text-(--primary)"
              >
                {pinned.includes(page.path) ? (
                  <StarFilled className="text-(--primary)" />
                ) : (
                  <StarOutlined />
                )}
              </button>
            </li>
          </Fragment>
        ))}
      </ul>
    </Modal>
  );
}
