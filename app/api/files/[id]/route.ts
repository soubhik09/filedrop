import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const file = await prisma.file.findUnique({
      where: { id },
      include: { user: { select: { name: true } } },
    });

    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    if (!file.isPublic) {
      return NextResponse.json({ error: "File is private" }, { status: 403 });
    }

    return NextResponse.json({
      file: {
        id: file.id,
        originalName: file.originalName,
        mimeType: file.mimeType,
        size: file.size,
        uploadedAt: file.uploadedAt,
        downloadCount: file.downloadCount,
        publicUrl: file.publicUrl,
        uploadedBy: file.user.name?.split(" ")[0] || "Anonymous",
      },
    });
  } catch (error) {
    console.error("File detail error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
