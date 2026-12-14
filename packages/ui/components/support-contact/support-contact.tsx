import type { ReactNode } from "react";
import { Typography } from "antd";
import {
  ClockCircleOutlined,
  CustomerServiceOutlined,
  LinkOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import { useSupportContact } from "../../hooks/use-support-contact";
import {
  supportChannels,
  type SupportChannel,
  type SupportChannelKind,
} from "./support-contact.util";

const { Text } = Typography;

const CHANNEL_ICONS: Record<SupportChannelKind, ReactNode> = {
  email: <MailOutlined />,
  phone: <PhoneOutlined />,
  url: <LinkOutlined />,
  hours: <ClockCircleOutlined />,
};

/**
 * Email and phone values stay plain text, so they can be selected and copied with the mouse
 * (dragging across a link drags the link instead). Their icon is what opens the mail or phone app.
 */
const isCopyable = (kind: SupportChannelKind) =>
  kind === "email" || kind === "phone";

interface ChannelLinkProps {
  channel: SupportChannel;
  className?: string;
  children: ReactNode;
}

function ChannelLink({ channel, className, children }: ChannelLinkProps) {
  const external = channel.kind === "url";
  return (
    <a
      href={channel.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      aria-label={`${CHANNEL_TITLES[channel.kind]}: ${channel.label}`}
      title={CHANNEL_ACTIONS[channel.kind]}
      className={className}
    >
      {children}
    </a>
  );
}

function Channel({ channel }: { channel: SupportChannel }) {
  const icon = (
    <span className="mr-1.5 text-(--primary)">
      {CHANNEL_ICONS[channel.kind]}
    </span>
  );
  if (!channel.href) {
    return (
      <Text type="secondary" className="whitespace-nowrap">
        {icon}
        {channel.label}
      </Text>
    );
  }
  if (isCopyable(channel.kind)) {
    return (
      <span className="break-all">
        <ChannelLink channel={channel}>{icon}</ChannelLink>
        <Text>{channel.label}</Text>
      </span>
    );
  }
  return (
    <ChannelLink channel={channel} className="break-all">
      {icon}
      {channel.label}
    </ChannelLink>
  );
}

const CHANNEL_TITLES: Record<SupportChannelKind, string> = {
  email: "Email",
  phone: "Call or text",
  url: "Website",
  hours: "Hours",
};

const CHANNEL_ACTIONS: Record<SupportChannelKind, string | undefined> = {
  email: "Send an email",
  phone: "Call this number",
  url: "Open the website",
  hours: undefined,
};

/** One row of the card: an icon tile, a small caption and the value. */
function ChannelRow({ channel }: { channel: SupportChannel }) {
  const tile =
    "flex size-9 shrink-0 items-center justify-center rounded-lg border border-(--border-subtle) bg-white text-base text-(--primary)";
  const row = "flex items-center gap-3 rounded-lg p-1.5";
  const copyable = isCopyable(channel.kind);
  const icon = CHANNEL_ICONS[channel.kind];
  const isRowLink = Boolean(channel.href) && !copyable;
  const content = (
    <>
      {channel.href && copyable ? (
        <ChannelLink
          channel={channel}
          className={`${tile} transition-colors hover:border-(--primary)`}
        >
          {icon}
        </ChannelLink>
      ) : (
        <span className={tile}>{icon}</span>
      )}
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-xs text-(--ant-color-text-secondary)">
          {CHANNEL_TITLES[channel.kind]}
        </span>
        <span
          className={`break-words text-sm font-medium ${isRowLink ? "text-(--primary)" : ""}`}
        >
          {channel.label}
        </span>
      </span>
    </>
  );
  if (!isRowLink) return <div className={row}>{content}</div>;
  return (
    <ChannelLink
      channel={channel}
      className={`${row} transition-colors hover:bg-white/70`}
    >
      {content}
    </ChannelLink>
  );
}

interface SupportContactProps {
  /**
   * `card`: a boxed block with a title, one channel per line (lock screens, Help Center, Billing).
   * `inline`: one wrapping line after a short lead-in (under an error or a notice).
   */
  variant?: "card" | "inline";
  /** Card heading, or the words before the channels in the inline form. */
  title?: string;
  /** Extra line under the card heading. */
  description?: string;
  className?: string;
}

/**
 * How to reach One Punch support, as the provider set it in their console. Renders nothing until
 * it has loaded (or if it can't), so a screen never waits on it or breaks because of it.
 */
export function SupportContact({
  variant = "card",
  title,
  description,
  className = "",
}: SupportContactProps) {
  const { data } = useSupportContact();
  const channels = supportChannels(data);
  if (channels.length === 0) return null;

  if (variant === "inline") {
    return (
      <div
        className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm ${className}`}
      >
        <Text type="secondary">
          <CustomerServiceOutlined className="mr-1.5" />
          {title ?? "Need help? Contact support:"}
        </Text>
        {channels.map((channel) => (
          <Channel key={channel.kind} channel={channel} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-xl border border-(--border-subtle) bg-(--primary-soft) p-4 text-left ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--primary) text-white">
          <CustomerServiceOutlined />
        </span>
        <div className="flex flex-col leading-snug">
          <Text strong>{title ?? "Contact support"}</Text>
          {description && (
            <Text type="secondary" className="text-xs">
              {description}
            </Text>
          )}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2">
        {channels.map((channel) => (
          <ChannelRow key={channel.kind} channel={channel} />
        ))}
      </div>
    </div>
  );
}
