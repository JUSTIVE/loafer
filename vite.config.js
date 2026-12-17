import react from "@vitejs/plugin-react";
import stylex from "@stylexswc/unplugin/vite";
export default ({ command }) => ({
  server: {
    proxy: { "/api": "http://127.0.0.1:" + (process.env.LOAFER_PORT || 4317) },
    watch: { ignored: ["**/.loafer*", "**/.loafer-work/**"] },
    host: "127.0.0.1",
    fs: {
      deny: [
        "**/.loafer-services/**",
        "**/.loafer-work/**",
        "**/.loafer*",
        "**/.env*",
        "**/.git/**",
      ],
    },
  },
  plugins: [
    react(),
    stylex({
      extractCSS: command === "build",
      rsOptions: { runtimeInjection: command === "serve", dev: command === "serve" },
    }),
  ],
});
