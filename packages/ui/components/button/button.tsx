import type { ComponentProps } from "react";
import { Button as AntButton } from "antd";
import { inferButtonIcon } from "./button-icon-rules";

type ButtonProps = ComponentProps<typeof AntButton>;

/**
 * antd's Button, with an icon picked from its label when none is given. Pass `icon={null}` for a
 * button that should stay text only.
 */
export function Button({ icon, children, ...props }: ButtonProps) {
  return (
    <AntButton
      icon={icon === undefined ? inferButtonIcon(children) : icon}
      {...props}
    >
      {children}
    </AntButton>
  );
}

// Input.Search and Dropdown look for this to treat the element as a real antd button.
Button.__ANT_BUTTON = true;
