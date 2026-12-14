/** How customers reach One Punch support, as set in the provider console. */
export interface SupportContactResponse {
  email: string;
  phone: string | null;
  hours: string | null;
  url: string | null;
}
