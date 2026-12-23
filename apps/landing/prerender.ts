import { rm } from "node:fs/promises";

// Coloca o HTML da página dentro do index.html gerado, para buscadores e prévias de link lerem o texto
const { html } = await import(`${import.meta.dir}/dist/server/entry-server.js`);
const index = Bun.file(`${import.meta.dir}/dist/index.html`);

await Bun.write(
  index,
  (await index.text()).replace("<!--app-->", () => html),
);
await rm(`${import.meta.dir}/dist/server`, { recursive: true });
