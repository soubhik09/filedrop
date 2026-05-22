"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import UploadZone from "@/components/UploadZone";
import CopyButton from "@/components/CopyButton";
import QRCodeDisplay from "@/components/QRCodeDisplay";

interface UploadedFile { id: string; originalName: string; publicUrl: string }

export default function UploadPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto max-w-2xl px-6 py-6">
            <div className="mb-6">
              <h1 className="text-lg font-semibold">Upload</h1>
              <p className="text-xs text-muted-foreground">Drag and drop or browse. Max 500MB per file.</p>
            </div>
            <UploadZone onUploadComplete={(file) => setUploadedFiles((prev) => [file, ...prev])} />
            {uploadedFiles.length > 0 && (
              <div className="mt-6 space-y-2">
                <h2 className="text-sm font-medium">Uploaded</h2>
                {uploadedFiles.map((file) => {
                  const shareUrl = `${window.location.origin}/f/${file.id}`;
                  return (
                    <div key={file.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{file.originalName}</p>
                        <p className="text-[11px] text-muted-foreground">Shareable link ready</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <CopyButton text={shareUrl} label="Copy" />
                        <QRCodeDisplay url={shareUrl} size={56} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
