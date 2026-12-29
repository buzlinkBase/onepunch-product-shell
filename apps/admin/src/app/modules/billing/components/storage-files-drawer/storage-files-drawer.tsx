import { useState } from "react";
import { Drawer, Input, Table, Tag, Tooltip } from "antd";
import { Button } from "@onepunch/ui/components/button/button";
import {
  DeleteOutlined,
  DownloadOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { downloadStoredFile, viewStoredFile } from "../../utils/stored-file";
import { STORAGE_MANAGER_LABEL } from "@onepunch/core/subscription/constants/label.const";
import {
  type StorageGroup,
  useStoredFiles,
} from "../../hooks/use-storage-manager-queries";
import type { StoredFileResponse } from "../../models/api/response/storage-manager-response.model";
import { formatManilaDate } from "@onepunch/core/subscription/utils/format";
import { formatBytes } from "@onepunch/core/subscription/utils/storage-manager";
import { DeleteStorageModal } from "../delete-storage-modal";

const PAGE_SIZE = 20;

interface StorageFilesDrawerProps {
  /** The category + year to list; null keeps the drawer closed. */
  group: StorageGroup | null;
  canManage: boolean;
  onClose: () => void;
}

/** One category's files for one year, oldest first, to pick the ones to delete. */
export function StorageFilesDrawer({
  group,
  canManage,
  onClose,
}: StorageFilesDrawerProps) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [deleting, setDeleting] = useState<string[] | null>(null);
  const [search, setSearch] = useState("");
  const { data, isFetching } = useStoredFiles(group, page, PAGE_SIZE, search);

  const columns: ColumnsType<StoredFileResponse> = [
    {
      title: STORAGE_MANAGER_LABEL.FILE_NAME,
      key: "file",
      render: (_, row) =>
        row.viewable === false ? (
          <span className="break-all">{row.fileName}</span>
        ) : (
          <Button
            type="link"
            className="h-auto! p-0! text-left! break-all! whitespace-normal!"
            onClick={() => void viewStoredFile(row)}
          >
            {row.fileName}
          </Button>
        ),
    },
    {
      title: STORAGE_MANAGER_LABEL.RECORD,
      key: "record",
      width: 180,
      render: (_, row) => (
        <div className="flex flex-col items-start gap-1">
          {row.recordLabel && <span>{row.recordLabel}</span>}
          {row.locked && (
            <Tooltip title={STORAGE_MANAGER_LABEL.LOCKED_TIP}>
              <Tag color="orange">{STORAGE_MANAGER_LABEL.LOCKED}</Tag>
            </Tooltip>
          )}
          {!row.deletable && (
            <Tooltip title={STORAGE_MANAGER_LABEL.PROCESSING_TIP}>
              <Tag>{STORAGE_MANAGER_LABEL.PROCESSING}</Tag>
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: STORAGE_MANAGER_LABEL.STORED,
      key: "stored",
      width: 110,
      render: (_, row) => formatManilaDate(row.storedAtUtc),
    },
    {
      title: STORAGE_MANAGER_LABEL.SIZE,
      key: "size",
      align: "right",
      width: 90,
      render: (_, row) => formatBytes(row.sizeBytes),
    },
    {
      key: "actions",
      width: 80,
      render: (_, row) => {
        const blocked = row.viewable === false;
        return (
          <div className="flex justify-end">
            <Tooltip
              title={
                blocked
                  ? STORAGE_MANAGER_LABEL.NOT_OPENABLE
                  : STORAGE_MANAGER_LABEL.VIEW
              }
            >
              <Button
                type="text"
                icon={<EyeOutlined />}
                aria-label={STORAGE_MANAGER_LABEL.VIEW}
                disabled={blocked}
                onClick={() => void viewStoredFile(row)}
              />
            </Tooltip>
            <Tooltip title={STORAGE_MANAGER_LABEL.DOWNLOAD}>
              <Button
                type="text"
                icon={<DownloadOutlined />}
                aria-label={STORAGE_MANAGER_LABEL.DOWNLOAD}
                disabled={blocked}
                onClick={() => void downloadStoredFile(row)}
              />
            </Tooltip>
          </div>
        );
      },
    },
  ];

  const close = () => {
    setPage(1);
    setSearch("");
    setSelected([]);
    onClose();
  };

  return (
    <Drawer
      open={!!group}
      onClose={close}
      width="min(920px, 100vw)"
      title={group ? `${group.label} · ${group.year}` : ""}
      destroyOnHidden
      extra={
        canManage && (
          <Button
            danger
            icon={<DeleteOutlined />}
            disabled={selected.length === 0}
            onClick={() => setDeleting(selected)}
          >
            {STORAGE_MANAGER_LABEL.DELETE_SELECTED}
            {selected.length > 0 ? ` (${selected.length})` : ""}
          </Button>
        )
      }
    >
      <Input.Search
        allowClear
        className="mb-3"
        placeholder={STORAGE_MANAGER_LABEL.SEARCH}
        onSearch={(value) => {
          setSearch(value.trim());
          setPage(1);
        }}
      />

      <Table
        rowKey="key"
        size="small"
        columns={columns}
        dataSource={data?.items ?? []}
        loading={isFetching}
        // Fixed columns so a long file name wraps instead of pushing the table sideways.
        tableLayout="fixed"
        scroll={{ x: 640 }}
        rowSelection={
          canManage
            ? {
                selectedRowKeys: selected,
                preserveSelectedRowKeys: true,
                onChange: (keys) => setSelected(keys.map(String)),
                getCheckboxProps: (row) => ({ disabled: !row.deletable }),
              }
            : undefined
        }
        pagination={{
          current: page,
          pageSize: PAGE_SIZE,
          total: data?.total ?? 0,
          showSizeChanger: false,
          onChange: setPage,
        }}
      />

      <DeleteStorageModal
        key={deleting?.join("|") ?? "none"}
        request={deleting ? { keys: deleting } : null}
        onClose={() => setDeleting(null)}
        onDeleted={() => setSelected([])}
      />
    </Drawer>
  );
}
