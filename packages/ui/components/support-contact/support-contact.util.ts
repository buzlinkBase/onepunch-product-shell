import type { SupportContactResponse } from "../../types/support-contact.model";

export type SupportChannelKind = "email" | "phone" | "hours" | "url";

export interface SupportChannel {
  kind: SupportChannelKind;
  label: string;
  /** Where clicking it goes; none for plain information (hours). */
  href?: string;
}

const clean = (value: string | null | undefined) => value?.trim() || null;

/** Digits and a leading "+" only, the form a tel: link needs. */
export const telHref = (phone: string) =>
  `tel:${phone.trim().replace(/(?!^\+)[^\d]/g, "")}`;

/** Only http(s) links are opened; anything else is dropped. */
export function safeUrl(url: string | null | undefined): string | null {
  const value = clean(url);
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

/** The ways to reach support, in display order, leaving out what isn't set. */
export function supportChannels(
  contact: SupportContactResponse | undefined,
): SupportChannel[] {
  if (!contact) return [];
  const channels: SupportChannel[] = [];
  const email = clean(contact.email);
  const phone = clean(contact.phone);
  const hours = clean(contact.hours);
  const url = safeUrl(contact.url);
  if (email)
    channels.push({ kind: "email", label: email, href: `mailto:${email}` });
  if (phone)
    channels.push({ kind: "phone", label: phone, href: telHref(phone) });
  if (url) channels.push({ kind: "url", label: displayUrl(url), href: url });
  if (hours) channels.push({ kind: "hours", label: hours });
  return channels;
}

/** A link without its scheme and trailing slash, for reading. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
