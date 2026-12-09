// A dev-only server for exporting the browser game's 3D models to the tvOS app.
// From the repo root: npm run tvos:export, then open
// http://localhost:5180/tvos/export/ and the models are written to
// tvos/AddisonBranchTV/Models.
import fs from "fs";
import path from "path";
import { defineConfig } from "vite";

const ROOT = path.resolve(__dirname, "../..");
const OUT = path.resolve(__dirname, "../AddisonBranchTV/Models");

const save = {
  name: "save-models",
  configureServer(server) {
    server.middlewares.use("/__save", (req, res) => {
      const name = new URL(req.url, "http://x").searchParams.get("name") || "";
      if (!/^[\w.-]+$/.test(name)) {
        res.statusCode = 400;
        res.end("bad name");
        return;
      }
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        fs.mkdirSync(OUT, { recursive: true });
        fs.writeFileSync(path.join(OUT, name), Buffer.concat(chunks));
        res.end("ok");
      });
    });
  }
};

export default defineConfig({
  root: ROOT,
  publicDir: false,
  resolve: { alias: { "@": path.resolve(ROOT, "src") } },
  server: { port: 5180, strictPort: true },
  plugins: [save]
});
