import { Children, isValidElement, type ReactNode } from "react";
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  AuditOutlined,
  BgColorsOutlined,
  BorderOutlined,
  CalendarOutlined,
  CaretRightOutlined,
  CheckCircleOutlined,
  CheckOutlined,
  CheckSquareOutlined,
  ClearOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  CloudDownloadOutlined,
  CompressOutlined,
  CopyOutlined,
  CreditCardOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  ExpandAltOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  FileAddOutlined,
  FileOutlined,
  FileSearchOutlined,
  FilterOutlined,
  KeyOutlined,
  LoginOutlined,
  LogoutOutlined,
  MinusOutlined,
  PlusOutlined,
  PoweroffOutlined,
  PrinterOutlined,
  ReloadOutlined,
  RocketOutlined,
  RollbackOutlined,
  SaveOutlined,
  ScanOutlined,
  SearchOutlined,
  SendOutlined,
  SettingOutlined,
  StopOutlined,
  SwapOutlined,
  SyncOutlined,
  TagOutlined,
  UndoOutlined,
  UploadOutlined,
  UserAddOutlined,
} from "@ant-design/icons";

type IconRule = [pattern: RegExp, icon: ReactNode];

/**
 * Label -> icon, first match wins, so specific phrases come before the verbs they start with
 * ("Pay later" before "Pay"). Patterns name whole actions rather than bare words where a label
 * could be data: a link button showing the employee "Mark Santos" must not get a check mark.
 */
const ICON_RULES: IconRule[] = [
  [/^(sign in|go to sign in)\b/i, <LoginOutlined />],
  [/^(sign out|stop impersonating)\b/i, <LogoutOutlined />],
  [/^(back|previous)\b/i, <ArrowLeftOutlined />],
  [/^(next|continue|proceed|go to|open)\b/i, <ArrowRightOutlined />],
  [/^(pay later|remind me later|later$|set time)/i, <ClockCircleOutlined />],
  [/^switch when idle$/i, <ClockCircleOutlined />],
  [/^(reset (password|access)|rotate key)/i, <KeyOutlined />],
  [/^((set|change) password|(don't )?have a password)/i, <KeyOutlined />],
  [/^clear\b/i, <ClearOutlined />],
  [/^free up\b/i, <ClearOutlined />],
  [/filters?$/i, <FilterOutlined />],
  [/^(save|update)\b/i, <SaveOutlined />],
  [/^(submit|send|resend|issue and|issue$)\b/i, <SendOutlined />],
  [/^(queue enroll|enroll on device)\b/i, <ScanOutlined />],
  [/^(cancel|close|dismiss)\b/i, <CloseOutlined />],
  [/^(delete|remove|void$)/i, <DeleteOutlined />],
  [/^(decline|reject)\b/i, <CloseCircleOutlined />],
  [/^(deactivate|disable|switch off)\b/i, <StopOutlined />],
  [/^(activate|enable|reboot)\b/i, <PoweroffOutlined />],
  [/^(approve|confirm|accept|yes, |acknowledge)/i, <CheckCircleOutlined />],
  [/^(done$|apply\b|i have saved|current plan|keep\b)/i, <CheckOutlined />],
  [/^mark (as|resolved|reimbursed)\b/i, <CheckOutlined />],
  [/^(select all|select ready)\b/i, <CheckSquareOutlined />],
  [/^deselect\b/i, <BorderOutlined />],
  [/^(retry|reload|refresh|recompute|check again)\b/i, <ReloadOutlined />],
  [/^(reset$|registry reset|undo$|reopen$)/i, <UndoOutlined />],
  [/^(withdraw)\b/i, <RollbackOutlined />],
  [/^sync\b/i, <SyncOutlined />],
  [/^(view|preview|show|read$)\b/i, <EyeOutlined />],
  [/^hide\b/i, <EyeInvisibleOutlined />],
  [/^expand all$/i, <ExpandAltOutlined />],
  [/^collapse all$/i, <CompressOutlined />],
  [/^(check logs)$/i, <FileSearchOutlined />],
  [/^(query|find me|search)\b/i, <SearchOutlined />],
  [/^(today|all in month)$/i, <CalendarOutlined />],
  [/^start review$/i, <CaretRightOutlined />],
  [/^decide$/i, <AuditOutlined />],
  [/^(pull attendance$|fetch from device)/i, <CloudDownloadOutlined />],
  [/^copy (to|templates)\b/i, <CopyOutlined />],
  [/^(import|upload)\b/i, <UploadOutlined />],
  [/^(download|export)\b/i, <DownloadOutlined />],
  [/^print\b/i, <PrinterOutlined />],
  [
    /^(pay$|pay now|choose\b|change plan|renew (early|now)|use credit)/i,
    <CreditCardOutlined />,
  ],
  [/^upgrade\b/i, <RocketOutlined />],
  [/^reduce$/i, <MinusOutlined />],
  [/^(issue a|record a|log follow-up)/i, <FileAddOutlined />],
  [/^(invite|assign$|join company)/i, <UserAddOutlined />],
  [/^(add|new|create)\b/i, <PlusOutlined />],
  [/^use as template$/i, <CopyOutlined />],
  [/^paint\b/i, <BgColorsOutlined />],
  [/^(edit$|change work plan)/i, <EditOutlined />],
  [/^manage$/i, <SettingOutlined />],
  [/^documents$/i, <FileOutlined />],
  [/^tag\b/i, <TagOutlined />],
  [/^swap\b/i, <SwapOutlined />],
];

const FILE_NAME = /\.\w{2,5}$/;

/** The button's text, or undefined when it holds markup that may bring its own icon. */
function labelOf(children: ReactNode): string | undefined {
  const parts = Children.toArray(children);
  if (parts.some(isValidElement)) return undefined;
  return parts.join("").trim();
}

/** The icon for a button's label; none for labels that are data, like amounts or file names. */
export function inferButtonIcon(children: ReactNode): ReactNode {
  const label = labelOf(children);
  if (!label || FILE_NAME.test(label)) return undefined;
  return ICON_RULES.find(([pattern]) => pattern.test(label))?.[1];
}
