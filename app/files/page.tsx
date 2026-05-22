"use client";

import { useEffect, useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import FileGrid from "@/components/FileGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Search, LayoutGrid, List, Upload } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

interface FileItem { id: string; originalName: string; mimeType: string; size: number; uploadedAt: string; downloadCount: number }

export default function FilesPage() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchFiles = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const res = await fetch(`/api/files?${params}`);
    if (res.ok) { const data = await res.json(); setFiles(data.files); }
    setLoading(false);
  }, [search]);

  useEffect(() => { const timer = setTimeout(fetchFiles, 300); return () => clearTimeout(timer); }, [fetchFiles]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/files/${deleteId}/delete`, { method: "DELETE" });
      if (res.ok) { setFiles((prev) => prev.filter((f) => f.id !== deleteId)); toast.success("File deleted"); }
      else { toast.error("Failed to delete file"); }
    } catch { toast.error("Failed to delete file"); }
    finally { setDeleting(false); setDeleteId(null); }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto max-w-4xl px-6 py-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h1 className="text-lg font-semibold">My Files</h1>
                <p className="text-xs text-muted-foreground">Manage and share your files</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Button variant={viewMode === "grid" ? "secondary" : "ghost"} size="icon" onClick={() => setViewMode("grid")} className="h-8 w-8"><LayoutGrid className="h-3.5 w-3.5" /></Button>
                <Button variant={viewMode === "list" ? "secondary" : "ghost"} size="icon" onClick={() => setViewMode("list")} className="h-8 w-8"><List className="h-3.5 w-3.5" /></Button>
                <Link href="/upload"><Button size="sm" className="gap-1 rounded-full text-xs"><Upload className="h-3 w-3" />Upload</Button></Link>
              </div>
            </div>

            <div className="mb-5 relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search files..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 pl-8 text-sm" />
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="aspect-square animate-pulse rounded-xl bg-muted" />)}
              </div>
            ) : (
              <FileGrid files={files} viewMode={viewMode} onDelete={(id) => setDeleteId(id)} emptyMessage={search ? "No files match" : "No files yet. Upload your first file!"} />
            )}
          </div>
        </main>
      </div>
      <MobileNav />

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Delete File</DialogTitle><DialogDescription>This cannot be undone.</DialogDescription></DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)} disabled={deleting}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleting}>{deleting ? "Deleting..." : "Delete"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
