import react from "@vitejs/plugin-react";
import stylex from "@stylexswc/unplugin/vite";
export default ({ command }) => ({
  test: { include: ["src/**/*.{test,spec}.{js,jsx,ts,tsx}"] },
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:" + (process.env.LOAFER_PORT || 4317),
        changeOrigin: false,
      },
    },
    watch: { ignored: ["**/.loafer*", "**/.loafer-work/**"] },
    host: "127.0.0.1",
    fs: {
      deny: [
        // A gate checkout may itself live under another project's private directory.
        process.cwd() + "/.loafer-services/**",
        process.cwd() + "/.loafer-work/**",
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
