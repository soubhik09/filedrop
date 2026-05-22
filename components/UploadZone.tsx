"use client";

import { useCallback, useState } from "react";
import { Upload, X, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase-client";
import { formatSize } from "@/lib/utils";

interface UploadZoneProps { onUploadComplete?: (file: { id: string; originalName: string; publicUrl: string }) => void }
interface UploadingFile { file: File; progress: number; status: "uploading" | "done" | "error"; error?: string }

const MAX_FILE_SIZE = 500 * 1024 * 1024;

export default function UploadZone({ onUploadComplete }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<UploadingFile[]>([]);

  const uploadFile = useCallback(async (file: File) => {
    if (file.size > MAX_FILE_SIZE) { setFiles((prev) => [...prev, { file, progress: 0, status: "error", error: "File exceeds 500MB limit" }]); return; }
    setFiles((prev) => [...prev, { file, progress: 0, status: "uploading" }]);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const formData = new FormData(); formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error || "Upload failed"); }
      const data = await res.json();
      setFiles((prev) => prev.map((f) => f.file === file ? { ...f, progress: 100, status: "done" } : f));
      onUploadComplete?.(data.file);
    } catch (err) {
      setFiles((prev) => prev.map((f) => f.file === file ? { ...f, status: "error", error: err instanceof Error ? err.message : "Upload failed" } : f));
    }
  }, [onUploadComplete]);

  const handleDrop = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); Array.from(e.dataTransfer.files).forEach(uploadFile); }, [uploadFile]);
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => { const s = e.target.files ? Array.from(e.target.files) : []; s.forEach(uploadFile); e.target.value = ""; }, [uploadFile]);

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border border-dashed p-10 transition-colors",
          isDragging ? "border-primary/40 bg-primary/5" : "border-border hover:border-primary/20"
        )}
      >
        <Upload className={cn("mb-3 h-5 w-5", isDragging ? "text-primary" : "text-muted-foreground/50")} />
        <p className="mb-1 text-sm font-medium">Drag & drop files here</p>
        <p className="mb-3 text-xs text-muted-foreground">or browse. Max 500MB.</p>
        <label className="cursor-pointer">
          <span className="inline-flex h-8 items-center rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground hover:bg-primary/90">Browse</span>
          <input type="file" className="hidden" multiple onChange={handleFileSelect} />
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-1.5">
          {files.map((f, i) => (
            <div key={i} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{f.file.name}</p>
                <p className="text-[10px] text-muted-foreground">{formatSize(f.file.size)}</p>
                {f.status === "uploading" && <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${f.progress}%` }} /></div>}
                {f.status === "error" && <p className="mt-0.5 text-[10px] text-destructive">{f.error}</p>}
              </div>
              {f.status === "done" && <CheckCircle className="h-4 w-4 flex-shrink-0 text-emerald-400" />}
              <button onClick={() => setFiles((prev) => prev.filter((x) => x.file !== f.file))} className="flex-shrink-0 text-muted-foreground hover:text-foreground"><X className="h-3 w-3" /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
