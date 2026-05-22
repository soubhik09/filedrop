"use client";

import Link from "next/link";
import { formatSize, getFileIcon } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Copy, Download, MoreVertical, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface FileCardProps {
  file: { id: string; originalName: string; mimeType: string; size: number; uploadedAt: string; downloadCount: number };
  onDelete?: (id: string) => void;
  viewMode?: "grid" | "list";
}

export default function FileCard({ file, onDelete, viewMode = "grid" }: FileCardProps) {
  const Icon = getFileIcon(file.mimeType);
  const isImage = file.mimeType.startsWith("image/");

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/f/${file.id}`);
    toast.success("Link copied");
  };

  if (viewMode === "list") {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 hover:bg-accent/50 transition-colors">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium">{file.originalName}</p>
          <p className="text-[10px] text-muted-foreground">{formatSize(file.size)} &middot; {new Date(file.uploadedAt).toLocaleDateString()} &middot; {file.downloadCount} downloads</p>
        </div>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" onClick={copyLink} className="h-7 w-7"><Copy className="h-3 w-3" /></Button>
          <Link href={`/f/${file.id}`} className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent"><Download className="h-3 w-3" /></Link>
          {onDelete && <Button variant="ghost" size="icon" onClick={() => onDelete(file.id)} className="h-7 w-7 text-destructive"><Trash2 className="h-3 w-3" /></Button>}
        </div>
      </div>
    );
  }

  return (
    <div className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/20">
      <Link href={`/f/${file.id}`}>
        <div className="relative aspect-square bg-muted/50">
          {isImage ? (
            <img src={`/api/files/${file.id}/download`} alt={file.originalName} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center"><Icon className="h-10 w-10 text-muted-foreground/30" /></div>
          )}
        </div>
      </Link>
      <div className="p-2.5">
        <p className="truncate text-xs font-medium">{file.originalName}</p>
        <p className="text-[10px] text-muted-foreground">{formatSize(file.size)} &middot; {file.downloadCount} downloads</p>
        <div className="mt-1.5 flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-6 w-6 items-center justify-center rounded-md opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100">
              <MoreVertical className="h-3 w-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={copyLink}><Copy className="mr-1.5 h-3 w-3" />Copy link</DropdownMenuItem>
              <Link href={`/f/${file.id}`}><DropdownMenuItem><Download className="mr-1.5 h-3 w-3" />Download</DropdownMenuItem></Link>
              {onDelete && <DropdownMenuItem onClick={() => onDelete(file.id)} className="text-destructive"><Trash2 className="mr-1.5 h-3 w-3" />Delete</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
