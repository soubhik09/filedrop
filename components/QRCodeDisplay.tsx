"use client";

import { QRCodeSVG } from "qrcode.react";

interface QRCodeDisplayProps { url: string; size?: number }

export default function QRCodeDisplay({ url, size = 180 }: QRCodeDisplayProps) {
  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-xl border border-border bg-white p-3">
      <QRCodeSVG value={url} size={size} bgColor="#ffffff" fgColor="#0a0a0a" level="M" />
      <p className="text-[10px] text-muted-foreground">Scan to download</p>
    </div>
  );
}
