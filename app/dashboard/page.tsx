"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import StorageBar from "@/components/StorageBar";
import FileGrid from "@/components/FileGrid";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatSize } from "@/lib/utils";
import { createClient } from "@/lib/supabase-client";
import { Upload, Files, HardDrive, ArrowUpRight } from "lucide-react";

interface DashboardData {
  totalFiles: number;
  storageUsed: number;
  recentFiles: Array<{ id: string; originalName: string; mimeType: string; size: number; uploadedAt: string; downloadCount: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const res = await fetch(`/api/files?limit=6&sort=date&order=desc`);
      if (res.ok) {
        const result = await res.json();
        setData({ totalFiles: result.total, storageUsed: 0, recentFiles: result.files });
        const userRes = await fetch("/api/user/stats");
        if (userRes.ok) {
          const stats = await userRes.json();
          setData((prev) => prev ? { ...prev, storageUsed: stats.storageUsed } : prev);
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto max-w-4xl px-6 py-6">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-lg font-semibold">Dashboard</h1>
                <p className="text-xs text-muted-foreground">Overview of your files</p>
              </div>
              <Link href="/upload">
                <Button size="sm" className="gap-1.5 rounded-full text-xs"><Upload className="h-3 w-3" />Upload</Button>
              </Link>
            </div>

            {loading ? (
              <div className="grid gap-3 sm:grid-cols-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
            ) : (
              <>
                <div className="mb-4 grid gap-3 sm:grid-cols-3">
                  <Card>
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Total Files</p>
                        <p className="text-xl font-semibold">{data?.totalFiles || 0}</p>
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10">
                        <Files className="h-3.5 w-3.5 text-blue-400" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Storage</p>
                        <p className="text-xl font-semibold">{formatSize(data?.storageUsed || 0)}</p>
                      </div>
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10">
                        <HardDrive className="h-3.5 w-3.5 text-teal-400" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <p className="mb-2 text-xs text-muted-foreground">Quick Actions</p>
                      <div className="flex gap-2">
                        <Link href="/upload"><Button size="sm" className="gap-1 rounded-full text-xs"><Upload className="h-3 w-3" />Upload</Button></Link>
                        <Link href="/files"><Button size="sm" variant="ghost" className="gap-1 text-xs">All Files <ArrowUpRight className="h-3 w-3" /></Button></Link>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="mb-5">
                  <CardContent className="p-3"><StorageBar used={data?.storageUsed || 0} /></CardContent>
                </Card>

                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-medium">Recent Uploads</h2>
                  <Link href="/files"><Button variant="ghost" size="sm" className="gap-1 text-xs">View all <ArrowUpRight className="h-3 w-3" /></Button></Link>
                </div>
                <FileGrid files={data?.recentFiles || []} emptyMessage="No files uploaded yet" />
              </>
            )}
          </div>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
