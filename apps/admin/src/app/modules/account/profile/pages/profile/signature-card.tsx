import { useState } from "react";
import { Alert, Card, Popconfirm, Typography, notification } from "antd";
import { SignatureOutlined } from "@ant-design/icons";
import { Button } from "@onepunch/ui/components/button/button";
import { SignatureImage } from "@onepunch/ui/components/signature/signature-image";
import { SignatureModal } from "@onepunch/ui/components/signature/signature-modal";
import {
  useMySignature,
  useRemoveMySignature,
} from "@onepunch/ui/hooks/use-my-signature";

/** The one signature the person signs with in every app and company. */
export function SignatureCard() {
  const { data, isLoading, isError, refetch } = useMySignature();
  const remove = useRemoveMySignature();
  const [open, setOpen] = useState(false);
  const image = data?.image;

  return (
    <Card title="My signature" loading={isLoading}>
      <Typography.Paragraph type="secondary">
        Used when you sign in any One Punch app, for every company you belong
        to. Changing or removing it doesn&apos;t change what you already signed.
      </Typography.Paragraph>
      {isError ? (
        <Alert
          type="error"
          showIcon
          title="Your signature could not be loaded."
          action={<Button onClick={() => void refetch()}>Try again</Button>}
        />
      ) : (
        <>
          {image && <SignatureImage image={image} name="you" />}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="primary"
              icon={<SignatureOutlined />}
              onClick={() => setOpen(true)}
            >
              {image ? "Change signature" : "Add signature"}
            </Button>
            {image && (
              <Popconfirm
                title="Remove your signature?"
                description="You'll be asked for a new one the next time you sign."
                okText="Remove"
                cancelText="Keep"
                okButtonProps={{ danger: true }}
                onConfirm={() =>
                  remove.mutate(undefined, {
                    onSuccess: () =>
                      notification.success({ message: "Signature removed" }),
                  })
                }
              >
                <Button danger loading={remove.isPending}>
                  Remove
                </Button>
              </Popconfirm>
            )}
          </div>
        </>
      )}
      {open && (
        <SignatureModal
          title="My signature"
          okText="Save"
          intro="Draw your signature, or upload a picture of it."
          onSaved={() => notification.success({ message: "Signature saved" })}
          onClose={() => setOpen(false)}
        />
      )}
    </Card>
  );
}
