"use client";

interface FilePreviewProps {
  mimeType: string;
  publicUrl: string;
  name: string;
}

export default function FilePreview({
  mimeType,
  publicUrl,
  name,
}: FilePreviewProps) {
  if (mimeType.startsWith("image/")) {
    return (
      <div className="overflow-hidden rounded-lg border border-border">
        <img
          src={publicUrl}
          alt={name}
          className="h-auto max-h-[500px] w-full object-contain"
        />
      </div>
    );
  }

  if (mimeType.startsWith("video/")) {
    return (
      <div className="overflow-hidden rounded-lg border border-border">
        <video
          src={publicUrl}
          controls
          className="h-auto max-h-[500px] w-full"
        >
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  if (mimeType.startsWith("audio/")) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <audio src={publicUrl} controls className="w-full">
          Your browser does not support the audio tag.
        </audio>
      </div>
    );
  }

  if (mimeType === "application/pdf") {
    return (
      <div className="overflow-hidden rounded-lg border border-border">
        <iframe src={publicUrl} className="h-[600px] w-full" title={name} />
      </div>
    );
  }

  return null;
}
