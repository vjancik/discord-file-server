"use client";

import {
  type ColumnDef,
  type SortingState,
  useTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { DeleteFileButton } from "@/components/files/delete-file-button";
import { DownloadFileButton } from "@/components/files/download-file-button";
import {
  DateCell,
  StatusBadge,
  ThumbCell,
} from "@/components/files/file-cells";
import {
  type FilesTableFeatures,
  filesTableFeatures,
  sortableHeader,
} from "@/components/files/files-table-features";
import { PreviewDialog } from "@/components/files/preview-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { FileView } from "@/lib/file-view";
import { formatBytes } from "@/lib/units";

export function FilesTable({
  files,
  skipConfirm,
}: {
  files: FileView[];
  skipConfirm: boolean;
}) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);

  // Stable identity across renders — TanStack derives state from its inputs
  // and a fresh array every render can wedge it in a re-render loop.
  const columns: ColumnDef<FilesTableFeatures, FileView>[] = useMemo(
    () => [
      {
        id: "thumb",
        header: "",
        cell: ({ row }) => <ThumbCell file={row.original} />,
        enableSorting: false,
      },
      {
        accessorKey: "fileName",
        header: sortableHeader("Name"),
        cell: ({ row }) => (
          <span
            className="block max-w-72 truncate font-medium"
            title={row.original.fileName}
          >
            {row.original.fileName}
          </span>
        ),
      },
      {
        accessorKey: "sizeBytes",
        header: sortableHeader("Size"),
        cell: ({ row }) => formatBytes(row.original.sizeBytes),
      },
      {
        accessorKey: "createdAt",
        header: sortableHeader("Uploaded"),
        cell: ({ row }) => <DateCell iso={row.original.createdAt} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <CopyButton value={row.original.shortUrl} label="Link" />
            <PreviewDialog file={row.original} />
            <DownloadFileButton file={row.original} />
            <DeleteFileButton
              fileId={row.original.id}
              fileName={row.original.fileName}
              skipConfirm={skipConfirm}
            />
          </div>
        ),
      },
    ],
    [skipConfirm],
  );

  const table = useTable({
    features: filesTableFeatures,
    data: files,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
  });

  if (files.length === 0) {
    return (
      <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
        No files yet — go upload something.
      </p>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id}>
              {hg.headers.map((h) => (
                <TableHead key={h.id}>
                  {h.isPlaceholder ? null : <table.FlexRender header={h} />}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getAllCells().map((cell) => (
                <TableCell key={cell.id}>
                  <table.FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
