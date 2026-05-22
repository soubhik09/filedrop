import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createServiceRoleClient } from "@/lib/supabase-server";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expiredFiles = await prisma.file.findMany({
    where: {
      expiresAt: { lte: new Date() },
    },
  });

  if (expiredFiles.length === 0) {
    return NextResponse.json({ deleted: 0 });
  }

  const supabase = await createServiceRoleClient();

  for (const file of expiredFiles) {
    await supabase.storage.from("uploads").remove([file.storedPath]);
    await prisma.user.update({
      where: { id: file.userId },
      data: { storageUsed: { decrement: file.size } },
    });
  }

  await prisma.file.deleteMany({
    where: { expiresAt: { lte: new Date() } },
  });

  return NextResponse.json({ deleted: expiredFiles.length });
}
