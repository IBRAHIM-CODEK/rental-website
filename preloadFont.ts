// =====================================================================
// Starts downloading the main font file straight away.
//
// The font (Geist, Latin letters) is named in the CSS, so normally the
// browser only finds it after the CSS has downloaded and been read.
// This adds <link rel="preload"> for that one file to index.html when
// building, so the big headings show in the right font sooner.
// Only the Latin file: the other alphabets download only if a page
// actually uses them. Fonts need crossorigin even from our own site.
// =====================================================================
import type { Plugin } from "vite-plus";

const FONT_FILE = /geist-latin-wght-normal-[\w-]+\.woff2$/;

export function preloadFont(): Plugin {
  return {
    name: "flux-preload-font",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, context) {
        const bundle = context.bundle;
        if (bundle === undefined) {
          return [];
        }
        const fontFile = Object.keys(bundle).find((fileName) => FONT_FILE.test(fileName));
        if (fontFile === undefined) {
          throw new Error("The Geist font file wasn't found in the build, so it can't be preloaded.");
        }
        return [
          {
            tag: "link",
            attrs: { rel: "preload", href: `/${fontFile}`, as: "font", type: "font/woff2", crossorigin: "" },
            injectTo: "head",
          },
        ];
      },
    },
  };
}
