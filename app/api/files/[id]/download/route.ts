import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createServiceRoleClient } from "@/lib/supabase-server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const file = await prisma.file.findUnique({
      where: { id },
    });

    if (!file) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    await prisma.file.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });

    const supabase = await createServiceRoleClient();
    const { data, error } = await supabase.storage
      .from("uploads")
      .download(file.storedPath);

    if (error || !data) {
      return NextResponse.redirect(file.publicUrl);
    }

    const headers = new Headers();
    headers.set(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(file.originalName)}"`
    );
    headers.set("Content-Type", file.mimeType);
    headers.set("Content-Length", String(data.size));

    return new NextResponse(data, { headers });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
