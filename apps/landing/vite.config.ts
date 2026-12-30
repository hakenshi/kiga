import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, lazyPlugins, loadEnv, type Plugin } from "vite-plus";

function s3AssetsProxy(env: Record<string, string>): Plugin {
  let client: S3Client | undefined;

  const getClient = () => {
    if (!client) {
      client = new S3Client({
        endpoint: env.S3_ENDPOINT,
        region: env.S3_REGION || "auto",
        forcePathStyle: true,
        credentials: {
          accessKeyId: env.S3_ACCESS_KEY_ID,
          secretAccessKey: env.S3_SECRET_ACCESS_KEY,
        },
      });
    }
    return client;
  };

  const handle = async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const pathname = (req.url ?? "").split("?")[0];
    if (!pathname.startsWith("/s3-assets/")) return next();

    const key = decodeURIComponent(pathname.slice("/s3-assets/".length));
    if (!key || key.includes("..")) {
      res.statusCode = 400;
      res.end("Bad Request");
      return;
    }

    try {
      const object = await getClient().send(
        new GetObjectCommand({
          Bucket: env.S3_BUCKET,
          Key: `assets/${key}`,
        }),
      );
      if (!object.Body) {
        res.statusCode = 404;
        res.end("Not Found");
        return;
      }

      const body = await object.Body.transformToByteArray();
      res.setHeader(
        "Content-Type",
        object.ContentType ?? "application/octet-stream",
      );
      res.setHeader("Content-Length", String(body.byteLength));
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.statusCode = 200;
      res.end(req.method === "HEAD" ? undefined : body);
    } catch (error) {
      const status = (error as { $metadata?: { httpStatusCode?: number } })
        ?.$metadata?.httpStatusCode;
      res.statusCode = status === 404 ? 404 : 502;
      res.end(status === 404 ? "Not Found" : "Failed to fetch asset");
    }
  };

  return {
    name: "s3-assets-proxy",
    configureServer(server) {
      server.middlewares.use(handle);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handle);
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, import.meta.dirname, ""),
    ...process.env,
  } as Record<string, string>;

  return {
    // Só o que está aqui chega ao navegador
    envPrefix: ["VITE_", "PRO_PAGE_URL"],
    preview: {
      allowedHosts: true,
    },
    lint: {
      plugins: ["react", "typescript", "oxc"],
      rules: {
        "react/rules-of-hooks": "error",
        "react/only-export-components": [
          "warn",
          {
            allowConstantExport: true,
          },
        ],
        "vite-plus/prefer-vite-plus-imports": "error",
      },
      options: {
        typeAware: true,
        typeCheck: true,
      },
      jsPlugins: [
        {
          name: "vite-plus",
          specifier: "vite-plus/oxlint-plugin",
        },
      ],
    },
    plugins: lazyPlugins(() => [
      s3AssetsProxy(env),
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
    ]),
    resolve: {
      alias: { "@": `${import.meta.dirname}/src` },
    },
  };
});
