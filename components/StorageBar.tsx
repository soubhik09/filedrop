"use client";

import { formatSize } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface StorageBarProps {
  used: number;
  total?: number;
}

export default function StorageBar({
  used,
  total = 1073741824,
}: StorageBarProps) {
  const percentage = Math.min((used / total) * 100, 100);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Storage used</span>
        <span className="font-medium">
          {formatSize(used)} / {formatSize(total)}
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
