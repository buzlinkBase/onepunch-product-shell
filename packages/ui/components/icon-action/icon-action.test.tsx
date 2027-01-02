import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { IconAction } from "./icon-action";

const { closed } = vi.hoisted(() => ({ closed: vi.fn(() => false) }));
vi.mock("@onepunch/core/subscription/hooks/use-company-closed", () => ({
  useCompanyClosed: closed,
}));

// A Popconfirm hands its child a ref and handlers; without them it opens off the screen.
it("passes the ref and the other props on to the button", () => {
  const ref = createRef<HTMLButtonElement>();
  const onClick = vi.fn();
  const onMouseEnter = vi.fn();
  render(
    <IconAction
      ref={ref}
      title="Delete"
      icon={null}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
    />,
  );

  const button = screen.getByRole("button", { name: "Delete" });
  expect(ref.current).toBe(button);
  fireEvent.mouseEnter(button);
  fireEvent.click(button);
  expect(onMouseEnter).toHaveBeenCalledOnce();
  expect(onClick).toHaveBeenCalledOnce();
});

it("hides a change while the company is closed", () => {
  closed.mockReturnValueOnce(true);
  render(<IconAction title="Delete" icon={null} write />);
  expect(screen.queryByRole("button")).toBeNull();
});
