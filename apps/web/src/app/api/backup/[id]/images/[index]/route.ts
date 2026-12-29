import { type NextRequest, NextResponse } from "next/server";
import { authorizeBackupRestore } from "@/lib/backup/authorize-restore";
import { getFromBucket } from "@/lib/s3";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; index: string }> },
) {
  const { id, index: rawIndex } = await context.params;
  const auth = await authorizeBackupRestore(request, id);
  if (!auth.ok) return auth.response;

  const index = Number(rawIndex);
  if (!Number.isInteger(index) || index < 0 || index >= auth.backup.images.length) {
    return NextResponse.json(
      { error: "Imagem do backup não encontrada." },
      { status: 404 },
    );
  }

  const image = auth.backup.images[index];
  const { body, contentType } = await getFromBucket(image.path);

  return new NextResponse(Buffer.from(body), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(body.byteLength),
    },
  });
}
