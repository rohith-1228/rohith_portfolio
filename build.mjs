import { build } from "esbuild";
import fs from "node:fs";
const result = await build({
  entryPoints: ["app.jsx"],
  bundle: true,
  minify: true,
  write: false,
  outdir: "dist",
  loader: {
    ".jpg": "dataurl",
    ".webp": "dataurl",
    ".pdf": "dataurl",
    ".woff2": "dataurl",
  },
  define: { "process.env.NODE_ENV": '"production"' },
});
const [js, css] = ["js", "css"].map(
  (ext) => result.outputFiles.find((f) => f.path.endsWith("." + ext)).text,
);
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync(
  "dist/index.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Veeravilli Rohith — AI & Web Developer</title><style>${css}</style></head><body><div id="root"></div><script>${js.replaceAll("</script", "<\\/script")}</script></body></html>`,
);
