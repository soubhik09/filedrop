"use client";

import FileCard from "./FileCard";
import { FileX } from "lucide-react";

interface FileGridProps {
  files: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    size: number;
    uploadedAt: string;
    downloadCount: number;
  }>;
  viewMode?: "grid" | "list";
  onDelete?: (id: string) => void;
  emptyMessage?: string;
}

export default function FileGrid({
  files,
  viewMode = "grid",
  onDelete,
  emptyMessage = "No files found",
}: FileGridProps) {
  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <FileX className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <p className="text-lg font-medium text-muted-foreground">
          {emptyMessage}
        </p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="space-y-2">
        {files.map((file) => (
          <FileCard
            key={file.id}
            file={file}
            onDelete={onDelete}
            viewMode="list"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {files.map((file) => (
        <FileCard key={file.id} file={file} onDelete={onDelete} />
      ))}
    </div>
  );
}
