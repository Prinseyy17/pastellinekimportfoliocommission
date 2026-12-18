import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Browsers refuse to run a separate module script or crossorigin stylesheet from a file:// page,
 * so a double-clicked dist/index.html would be blank. Inlining the app's JS and CSS into the
 * page lets it open straight from disk; images stay as files in dist/assets.
 */
function openFromDisk(): Plugin {
  return {
    name: "open-from-disk",
    apply: "build",
    enforce: "post",
    generateBundle(_opts, bundle) {
      const page = bundle["index.html"];
      if (!page || page.type !== "asset") return;
      let html = String(page.source);
      for (const [name, file] of Object.entries(bundle)) {
        const ref = new RegExp(`<script[^>]*src="\\./${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*></script>`);
        const css = new RegExp(`<link[^>]*href="\\./${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`);
        if (file.type === "chunk" && ref.test(html)) {
          // Module scripts are deferred; keep that by inlining at the end of <body>.
          html = html.replace(ref, "");
          // Images were resolved against the script's own URL (dist/assets/); once the script
          // lives in the page, point those lookups back at the assets folder.
          const code = file.code
            .replace(/import\.meta\.url/g, 'new URL("./assets/", document.baseURI).href')
            .replace(/<\/script/gi, "<\\/script");
          html = html.replace("</body>", () => `<script type="module">${code}</script>\n</body>`);
          delete bundle[name];
        } else if (file.type === "asset" && name.endsWith(".css") && css.test(html)) {
          html = html.replace(css, () => `<style>${String(file.source)}</style>`);
          delete bundle[name];
        }
      }
      page.source = html;
    },
  };
}

// base "./" lets the built site run from any sub-folder (routing is hash-based).
export default defineConfig({
  base: "./",
  plugins: [react(), openFromDisk()],
  build: { modulePreload: false },
  server: { port: 4185, strictPort: true },
});
