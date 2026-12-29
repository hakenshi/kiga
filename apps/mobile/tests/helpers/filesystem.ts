import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

function toNativePath(uriOrPath: string): string {
  return uriOrPath.replace(/^file:\/\//, "");
}

function toFileUri(nativePath: string): string {
  return nativePath.startsWith("file://") ? nativePath : `file://${nativePath}`;
}

function joinParts(parts: (string | TestFile | TestDirectory)[]): string {
  const raw = parts.map((part) => {
    if (typeof part === "string") return toNativePath(part);
    return toNativePath(part.uri);
  });
  return join(...raw);
}

export class TestDirectory {
  readonly uri: string;

  constructor(...uris: (string | TestFile | TestDirectory)[]) {
    this.uri = toFileUri(joinParts(uris));
  }

  get exists(): boolean {
    return existsSync(toNativePath(this.uri));
  }

  create(options?: { intermediates?: boolean; idempotent?: boolean }) {
    mkdirSync(toNativePath(this.uri), {
      recursive: Boolean(options?.intermediates ?? true),
    });
  }

  delete() {
    rmSync(toNativePath(this.uri), { recursive: true, force: true });
  }
}

export class TestFile {
  readonly uri: string;

  constructor(...uris: (string | TestFile | TestDirectory)[]) {
    const first = uris[0];
    if (
      uris.length === 1 &&
      typeof first === "string" &&
      first.startsWith("content://")
    ) {
      this.uri = first;
    } else {
      this.uri = toFileUri(joinParts(uris));
    }
  }

  get name(): string {
    return basename(toNativePath(this.uri));
  }

  get exists(): boolean {
    if (this.uri.startsWith("content://")) {
      return contentUriMap.has(this.uri);
    }
    return existsSync(toNativePath(this.uri));
  }

  write(data: Uint8Array | string) {
    const target = toNativePath(this.uri);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, data);
  }

  bytesSync(): Uint8Array {
    return new Uint8Array(readFileSync(toNativePath(this.uri)));
  }

  copy(destination: TestFile) {
    const destPath = toNativePath(destination.uri);
    mkdirSync(dirname(destPath), { recursive: true });
    if (this.uri.startsWith("content://")) {
      const backing = contentUriMap.get(this.uri);
      if (!backing) throw new Error(`Missing content URI: ${this.uri}`);
      copyFileSync(backing, destPath);
      return;
    }
    copyFileSync(toNativePath(this.uri), destPath);
  }

  delete() {
    rmSync(toNativePath(this.uri), { force: true });
  }
}

const contentUriMap = new Map<string, string>();
let rootDir = join(tmpdir(), `kiga-mobile-test-fs-${process.pid}`);

export function registerContentUri(contentUri: string, nativeFilePath: string) {
  contentUriMap.set(contentUri, nativeFilePath);
}

export function resetTestFilesystem() {
  contentUriMap.clear();
  rmSync(rootDir, { recursive: true, force: true });
  rootDir = join(
    tmpdir(),
    `kiga-mobile-test-fs-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  );
  mkdirSync(join(rootDir, "cache"), { recursive: true });
  mkdirSync(join(rootDir, "document"), { recursive: true });
}

export const TestPaths = {
  get cache() {
    return new TestDirectory(join(rootDir, "cache"));
  },
  get document() {
    return new TestDirectory(join(rootDir, "document"));
  },
};

export const sharingCalls: { uri: string; options?: unknown }[] = [];
export const testSharing = {
  shareAsync: async (uri: string, options?: unknown) => {
    sharingCalls.push({ uri, options });
  },
};

export const dbBackupHooks = {
  exportDb: async (_path: string, _password: string) => {},
  restoreDb: async (_path: string, _password: string) => {},
};
