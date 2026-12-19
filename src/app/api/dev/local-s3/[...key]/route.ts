import { NextResponse } from "next/server";
import {
  isLocalTmpStorageEnabled,
  verifyLocalStorageSignature,
  writeLocalTmpChunk,
} from "@/lib/storage/s3";

export async function PUT(
  request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  if (!isLocalTmpStorageEnabled()) {
    return NextResponse.json({ error: "Not Found" }, { status: 404 });
  }

  const { key } = await context.params;
  const s3Key = key.map((seg) => decodeURIComponent(seg)).join("/");
  const url = new URL(request.url);
  const exp = Number(url.searchParams.get("exp") ?? "0");
  const sig = url.searchParams.get("sig") ?? "";

  if (!verifyLocalStorageSignature(s3Key, exp, sig)) {
    return NextResponse.json(
      { error: "Firma presignada local inválida o expirada." },
      { status: 403 }
    );
  }

  const arrayBuffer = await request.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await writeLocalTmpChunk(s3Key, buffer);

  return new NextResponse(null, { status: 200 });
}
