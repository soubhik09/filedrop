import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const type = searchParams.get("type") || "all";
    const sort = searchParams.get("sort") || "date";
    const order = searchParams.get("order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = {
      userId: user.id,
    };

    if (search) {
      where.originalName = { contains: search, mode: "insensitive" };
    }

    if (type !== "all") {
      const mimeMap: Record<string, string[]> = {
        image: ["image/%"],
        video: ["video/%"],
        document: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument%", "text/plain"],
        archive: ["application/zip", "application/x-rar%", "application/x-7z%"],
      };
      if (mimeMap[type]) {
        where.mimeType = { in: mimeMap[type] };
      }
    }

    const orderBy: Record<string, string> = {};
    switch (sort) {
      case "name":
        orderBy.originalName = order;
        break;
      case "size":
        orderBy.size = order;
        break;
      case "downloads":
        orderBy.downloadCount = order;
        break;
      default:
        orderBy.uploadedAt = order;
    }

    const [files, total] = await Promise.all([
      prisma.file.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.file.count({ where }),
    ]);

    return NextResponse.json({ files, total, page, limit });
  } catch (error) {
    console.error("Files list error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
