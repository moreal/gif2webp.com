import { defineConfig } from 'vite'
import solid from '@solidjs/vite-plugin'
import isolation from "./.vite/plugins/isolation.ts"

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        assetFileNames: (chunkInfo) => {
          const noHashFiles = ["vips-es6.js", "vips.wasm"];
          if (chunkInfo.names instanceof Array && chunkInfo.names.length === 1 && noHashFiles.includes(chunkInfo.names[0])) {
            return "assets/[name].[ext]";
          }

          // if (noHashFiles.includes(chunkInfo.name)) {
          //   return "[name].js"; // Keep file unhashed
          // }

          return "assets/[name]-[hash].[ext]";
        }
      }
    }
  },
  plugins: [
    // Compiles for hydration: scripts/prerender.mjs renders the pages at build time.
    solid({ ssr: true }),
    isolation(),
  ],
  optimizeDeps: {
    exclude: [
      'wasm-vips'
    ]
  }
})
