import { useState } from "react";
import { SignatureOutlined } from "@ant-design/icons";
import { Button } from "../button/button";
import { SignatureModal } from "./signature-modal";

/** Lets a person set the signature they sign with, in every app. */
export function MySignatureButton({ onSaved }: { onSaved?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button icon={<SignatureOutlined />} onClick={() => setOpen(true)}>
        My signature
      </Button>
      {open && (
        <SignatureModal
          title="My signature"
          okText="Save"
          intro="Used when you sign in any One Punch app. A new one doesn't change what you already signed."
          onSaved={onSaved}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
