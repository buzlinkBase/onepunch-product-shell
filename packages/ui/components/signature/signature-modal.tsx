import { useState, type ReactNode } from "react";
import { Alert, Modal, Spin } from "antd";
import {
  useMySignature,
  useSaveMySignature,
} from "../../hooks/use-my-signature";
import { Button } from "../button/button";
import { SignatureImage } from "./signature-image";
import { SignaturePad } from "./signature-pad";

interface Props {
  title: string;
  okText: string;
  intro: ReactNode;
  /**
   * Runs once the signature is saved: signs the document. False when the person went on without a signature
   * (withoutText). Without it, the dialog only sets the signature.
   */
  onConfirm?: (withSignature: boolean) => Promise<unknown>;
  /** Offers to go on without a signature while the person has none saved. The text of that button. */
  withoutText?: string;
  /** Runs after a new signature is saved, before the document is signed. */
  onSaved?: () => void;
  onClose: () => void;
}

/** Shows the person's own signature, or asks for one, before it is used. Mount it only while it is open. */
export function SignatureModal({
  title,
  okText,
  intro,
  onConfirm,
  withoutText,
  onSaved,
  onClose,
}: Props) {
  const { data, isLoading, isError, refetch } = useMySignature();
  const save = useSaveMySignature();
  const [replacing, setReplacing] = useState(false);
  const [drawn, setDrawn] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const saved = data?.image ?? null;
  const usesSaved = !!saved && !replacing;

  const confirm = async (withSignature: boolean) => {
    setBusy(true);
    try {
      if (withSignature && !usesSaved && drawn) {
        await save.mutateAsync(drawn);
        onSaved?.();
        // If signing fails now, the new signature is already the saved one.
        setReplacing(false);
      }
      await onConfirm?.(withSignature);
      onClose();
    } catch {
      // The reason was already shown. Stay open to try again.
    } finally {
      setBusy(false);
    }
  };

  const body = () => {
    if (isLoading)
      return (
        <div className="flex h-40 items-center justify-center">
          <Spin />
        </div>
      );
    // Asking for a new one here would replace a signature that only failed to load.
    if (isError)
      return (
        <Alert
          type="error"
          showIcon
          title="Your signature could not be loaded."
          action={<Button onClick={() => void refetch()}>Try again</Button>}
        />
      );
    if (usesSaved)
      return (
        <>
          <SignatureImage image={saved} name="you" />
          <a
            className="mt-2 inline-block"
            onClick={() => {
              setDrawn(null);
              setReplacing(true);
            }}
          >
            Use a new signature
          </a>
        </>
      );
    return (
      <>
        <SignaturePad onChange={setDrawn} />
        {saved && (
          <a
            className="mt-2 inline-block"
            onClick={() => {
              setReplacing(false);
              setDrawn(null);
            }}
          >
            Keep the signature I have
          </a>
        )}
      </>
    );
  };

  return (
    <Modal
      open
      title={title}
      width={640}
      maskClosable={false}
      onCancel={onClose}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          {withoutText && data && !saved && (
            <Button disabled={busy} onClick={() => void confirm(false)}>
              {withoutText}
            </Button>
          )}
          <Button
            type="primary"
            loading={busy}
            disabled={isError || (usesSaved ? !onConfirm : !drawn)}
            onClick={() => void confirm(true)}
          >
            {okText}
          </Button>
        </div>
      }
    >
      <div className="mb-3">{intro}</div>
      {body()}
    </Modal>
  );
}
