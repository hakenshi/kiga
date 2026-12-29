import { type NextRequest, NextResponse } from "next/server";
import { authorizeBackupRestore } from "@/lib/backup/authorize-restore";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const auth = await authorizeBackupRestore(request, id);
  if (!auth.ok) return auth.response;

  const { backup } = auth;

  return NextResponse.json(
    {
      id: backup._id.toHexString(),
      filePath: backup.filePath,
      images: backup.images.map((image, index) => ({
        index,
        local_path: image.local_path,
        path: image.path,
      })),
      createdAt: backup.createdAt.toISOString(),
    },
    { status: 200 },
  );
}
