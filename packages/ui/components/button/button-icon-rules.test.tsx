import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import {
  ArrowLeftOutlined,
  CheckOutlined,
  ClearOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  CloudDownloadOutlined,
  CopyOutlined,
  CreditCardOutlined,
  DeleteOutlined,
  FilterOutlined,
  KeyOutlined,
  SaveOutlined,
  ScanOutlined,
  SendOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import { inferButtonIcon } from "./button-icon-rules";

const iconType = (label: Parameters<typeof inferButtonIcon>[0]) => {
  const icon = inferButtonIcon(label);
  return isValidElement(icon) ? icon.type : undefined;
};

describe("inferButtonIcon", () => {
  it.each([
    ["Save", SaveOutlined],
    ["Save Changes", SaveOutlined],
    ["Back", ArrowLeftOutlined],
    ["Back to Sign In", ArrowLeftOutlined],
    ["Cancel", CloseOutlined],
    ["Pay later", ClockCircleOutlined],
    ["Pay now", CreditCardOutlined],
    ["Renew early", CreditCardOutlined],
    ["Renew now", CreditCardOutlined],
    ["Use credit", CreditCardOutlined],
    ["Reset Password", KeyOutlined],
    ["Reset", UndoOutlined],
    ["Clear filters", ClearOutlined],
    ["Apply Filters", FilterOutlined],
    ["Submit (3 entries)", SendOutlined],
    ["Mark as Submitted", CheckOutlined],
    ["Copy to 2 devices", CopyOutlined],
    ["Fetch from device (3)", CloudDownloadOutlined],
    ["Enroll on device", ScanOutlined],
    ["Send to device (2)", SendOutlined],
    ["Remove from device (2)", DeleteOutlined],
  ])("picks the icon for %s", (label, expected) => {
    expect(iconType(label)).toBe(expected);
  });

  it("joins text split across JSX expressions", () => {
    expect(iconType(["Submit", " (2 entries)"])).toBe(SendOutlined);
  });

  it.each(["Mark Santos", "Paint.pdf", "₱1,200.00", "INV-0042", ""])(
    "gives data label %j no icon",
    (label) => {
      expect(inferButtonIcon(label)).toBeUndefined();
    },
  );

  it("leaves a label with its own markup alone", () => {
    expect(
      inferButtonIcon(
        <>
          <SaveOutlined /> Save
        </>,
      ),
    ).toBeUndefined();
  });
});
