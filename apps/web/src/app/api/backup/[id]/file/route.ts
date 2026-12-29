import { type NextRequest, NextResponse } from "next/server";
import { authorizeBackupRestore } from "@/lib/backup/authorize-restore";
import { getFromBucket } from "@/lib/s3";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const auth = await authorizeBackupRestore(request, id);
  if (!auth.ok) return auth.response;

  const { body, contentType } = await getFromBucket(auth.backup.filePath);

  return new NextResponse(Buffer.from(body), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(body.byteLength),
    },
  });
}
