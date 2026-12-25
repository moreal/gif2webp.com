import type { Connect, Plugin } from "vite";

const setIsolationHeaders: Connect.NextHandleFunction = (_req, res, next) => {
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");

  next();
};

// Mirrors _headers, which applies only to the deployed site. wasm-vips needs a
// cross-origin isolated page to use SharedArrayBuffer.
const crossOriginIsolation: () => Plugin = () => ({
  name: 'isolation',

  configureServer(server) {
    server.middlewares.use(setIsolationHeaders);
  },

  configurePreviewServer(server) {
    server.middlewares.use(setIsolationHeaders);
  }
});

export default crossOriginIsolation
