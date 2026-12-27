import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, lazyPlugins } from "vite-plus";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { contentSecurityPolicy } from "./contentSecurityPolicy.ts";
import { preloadFont } from "./preloadFont.ts";

// https://vite.dev/config/
export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns: ["src/routeTree.gen.ts", ".agents/**"],
  },
  lint: {
    ignorePatterns: ["src/routeTree.gen.ts", ".agents/**"],
    plugins: ["react", "typescript", "oxc"],
    rules: {
      "react/rules-of-hooks": "error",
      "react/only-export-components": "off",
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
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // The libraries every page needs go in their own files. They change
        // far less often than our code, so after an update visitors only
        // download the small app file again, not React and friends.
        // Only list libraries the first page needs: a library that only
        // lazy pages use (GSAP, file storage) must stay out of these.
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            {
              name: "vendor",
              test: /node_modules[\\/](@tanstack[\\/](react-router|router-core|history|store)|@reduxjs|redux|react-redux|immer|reselect|@supabase[\\/](auth-js|postgrest-js))[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  // The admin panel runs on 5173, so the website gets its own port.
  server: {
    port: 5180,
  },
  plugins: lazyPlugins(() => [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    contentSecurityPolicy(),
    preloadFont(),
  ]),
});
