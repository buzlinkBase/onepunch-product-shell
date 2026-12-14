import { useRef } from "react";
import { Empty, Popconfirm, message } from "antd";
import { DeleteOutlined, UploadOutlined } from "@ant-design/icons";
import { Button } from "../button/button";
import { InfoTip } from "../info-tip/info-tip";
import {
  BANNER_MAX_BYTES,
  IMAGE_ACCEPT,
  imageFileProblem,
} from "../image-upload/image-file";
import { problemDetail } from "@onepunch/core/auth/guard-error";
import { useCompanyClosed } from "@onepunch/core/subscription/hooks/use-company-closed";

interface Props {
  /** What the image is, e.g. "Page header". */
  label: string;
  hint: string;
  /** A link to the current image; empty for none. */
  url?: string | null;
  canManage: boolean;
  uploading?: boolean;
  removing?: boolean;
  /** Stores the chosen file; rejects with a message to show when it fails. */
  onUpload: (file: File) => Promise<unknown>;
  onRemove: () => Promise<unknown>;
}

/** Pick-and-upload for one wide image (a page header or footer), shown at full width. */
export function BannerUpload({
  label,
  hint,
  url,
  canManage,
  uploading,
  removing,
  onUpload,
  onRemove,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const closed = useCompanyClosed();
  const editable = canManage && !closed;
  const name = label.toLowerCase();

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const problem = imageFileProblem(file, BANNER_MAX_BYTES);
    if (problem) {
      message.error(problem);
      return;
    }
    try {
      await onUpload(file);
      message.success(`${label} saved.`);
    } catch (err) {
      message.error(
        problemDetail(err, `Couldn't upload the ${name}. Please try again.`),
      );
    }
  };

  const drop = async () => {
    try {
      await onRemove();
      message.success(`${label} removed.`);
    } catch (err) {
      message.error(
        problemDetail(err, `Couldn't remove the ${name}. Please try again.`),
      );
    }
  };

  return (
    <div className="rounded-lg border border-solid border-(--ant-color-border) p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1 font-medium">
          {label}
          <InfoTip title={hint} />
        </span>
        {editable && (
          <div className="flex gap-2">
            <Button
              icon={<UploadOutlined />}
              loading={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {url ? "Replace" : "Upload"}
            </Button>
            {url && (
              <Popconfirm title={`Remove the ${name}?`} onConfirm={drop}>
                <Button danger icon={<DeleteOutlined />} loading={removing}>
                  Remove
                </Button>
              </Popconfirm>
            )}
          </div>
        )}
      </div>
      {url ? (
        <img src={url} alt={label} className="max-h-28 w-full object-contain" />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No image" />
      )}
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        hidden
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
