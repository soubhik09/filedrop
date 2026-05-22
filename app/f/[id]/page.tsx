"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import FilePreview from "@/components/FilePreview";
import QRCodeDisplay from "@/components/QRCodeDisplay";
import CopyButton from "@/components/CopyButton";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatSize, getFileIcon } from "@/lib/utils";
import { Download, AlertCircle } from "lucide-react";

interface FileData { id: string; originalName: string; mimeType: string; size: number; uploadedAt: string; downloadCount: number; publicUrl: string; uploadedBy: string }

export default function FileDetailPage() {
  const params = useParams();
  const [file, setFile] = useState<FileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFile() {
      try {
        const res = await fetch(`/api/files/${params.id}`);
        if (!res.ok) { const data = await res.json(); throw new Error(data.error || "File not found"); }
        const data = await res.json(); setFile(data.file);
      } catch (err) { setError(err instanceof Error ? err.message : "Failed to load file"); }
      finally { setLoading(false); }
    }
    fetchFile();
  }, [params.id]);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/f/${params.id}` : "";

  if (loading) return <div className="min-h-screen"><Navbar /><div className="mx-auto max-w-2xl px-6 py-10"><Skeleton className="mb-4 h-[250px] w-full rounded-xl" /><Skeleton className="mb-2 h-6 w-48" /><Skeleton className="h-3 w-32" /></div></div>;

  if (error || !file) return (
    <div className="min-h-screen"><Navbar />
      <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
        <AlertCircle className="mb-3 h-8 w-8 text-muted-foreground/40" />
        <h1 className="mb-1 text-lg font-semibold">File not found</h1>
        <p className="mb-5 text-xs text-muted-foreground">{error || "This file may have been deleted."}</p>
        <Link href="/"><Button size="sm" className="rounded-full text-xs">Go Home</Button></Link>
      </div>
    </div>
  );

  const Icon = getFileIcon(file.mimeType);

  return (
    <div className="min-h-screen"><Navbar />
      <div className="mx-auto max-w-2xl px-6 py-8">
        <FilePreview mimeType={file.mimeType} publicUrl={file.publicUrl} name={file.originalName} />
        <div className="mt-5 rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><Icon className="h-5 w-5 text-primary" /></div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-base font-semibold">{file.originalName}</h1>
              <p className="text-xs text-muted-foreground">{formatSize(file.size)} &middot; {file.mimeType}</p>
            </div>
          </div>

          <div className="mb-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div><p className="text-muted-foreground">Uploaded by</p><p className="font-medium">{file.uploadedBy}</p></div>
            <div><p className="text-muted-foreground">Date</p><p className="font-medium">{new Date(file.uploadedAt).toLocaleDateString()}</p></div>
            <div><p className="text-muted-foreground">Size</p><p className="font-medium">{formatSize(file.size)}</p></div>
            <div><p className="text-muted-foreground">Downloads</p><p className="font-medium">{file.downloadCount}</p></div>
          </div>

          <div className="flex gap-2">
            <a href={`/api/files/${file.id}/download`} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary/90">
              <Download className="h-3 w-3" />Download
            </a>
            <CopyButton text={shareUrl} label="Copy Link" />
          </div>

          <div className="mt-6 flex flex-col items-center gap-3 border-t border-border pt-5 sm:flex-row sm:justify-between">
            <div>
              <p className="text-xs font-medium">Share via QR Code</p>
              <p className="text-[10px] text-muted-foreground">Scan with another device</p>
            </div>
            <QRCodeDisplay url={shareUrl} size={120} />
          </div>
        </div>
      </div>
    </div>
  );
}
