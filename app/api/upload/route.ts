import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient, createServiceRoleClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.upsert({
      where: { id: user.id },
      update: { email: user.email! },
      create: {
        id: user.id,
        email: user.email!,
        name: user.user_metadata?.name,
      },
    });

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > 500 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File exceeds 500MB limit" },
        { status: 400 }
      );
    }

    const fileId = crypto.randomUUID();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storedPath = `uploads/${user.id}/${fileId}/${safeName}`;

    const serviceClient = await createServiceRoleClient();
    const { data: uploadData, error: uploadError } =
      await serviceClient.storage.from("uploads").upload(storedPath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: "Upload failed: " + uploadError.message },
        { status: 500 }
      );
    }

    const {
      data: { publicUrl },
    } = serviceClient.storage.from("uploads").getPublicUrl(storedPath);

    const dbFile = await prisma.file.create({
      data: {
        id: fileId,
        userId: user.id,
        originalName: file.name,
        storedPath,
        publicUrl,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { storageUsed: { increment: file.size } },
    });

    return NextResponse.json({
      file: {
        id: dbFile.id,
        originalName: dbFile.originalName,
        publicUrl: dbFile.publicUrl,
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
