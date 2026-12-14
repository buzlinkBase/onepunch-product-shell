import type { ReactNode } from "react";
import { Typography } from "antd";
import { useRouterState } from "@tanstack/react-router";
import { getPageIcon } from "@/app/layouts/main-layout/navigation";
import { InfoTip } from "@onepunch/ui/components/info-tip/info-tip";

const { Title } = Typography;

interface PageTitleProps {
  children: ReactNode;
  /** Overrides the icon of the menu page this route belongs to. */
  icon?: ReactNode;
  /** What the page is for, shown when the info icon beside the title is hovered. */
  info?: ReactNode;
}

/** A page's main heading, led by the same icon as its menu entry. */
export function PageTitle({ children, icon, info }: PageTitleProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const resolvedIcon = icon ?? getPageIcon(pathname);
  return (
    <Title level={4} className="mb-0! flex items-center gap-2">
      {resolvedIcon && (
        <span className="inline-flex text-(--primary)">{resolvedIcon}</span>
      )}
      <span>
        {children}
        <InfoTip title={info} />
      </span>
    </Title>
  );
}
