import { mergeConfig } from "vite";
import base from "./vite.config.ts";

// Browser demo: the same index.html and app, started by demo/main.ts. See docs/DEVELOPMENT.md#browser-demo.
const CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; form-action 'none'";
export default mergeConfig(base, {
  build: { outDir: "dist-demo" },
  plugins: [{
    name: "demo-entry",
    transformIndexHtml: {
      order: "pre",
      handler: (html: string) => html.replace("/src/main.tsx", "/demo/main.ts").replace("<title>AutoResume</title>", `<meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <title>AutoResume demo</title>`),
    },
  }],
});
