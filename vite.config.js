// vite.config.js (alternative setup)
import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  root: "src",
  publicDir: "../public",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, "src/index.html"),
        login: resolve(__dirname, "src/pages/login.html"),
        register: resolve(__dirname, "src/pages/register.html"),
        note: resolve(__dirname, "src/pages/note.html"),
        create: resolve(__dirname, "src/pages/create.html"),
        myNotes: resolve(__dirname, "src/pages/my-notes.html"),
        adminDashboard: resolve(__dirname, "src/pages/admin/dashboard.html"),
        adminUsers: resolve(__dirname, "src/pages/admin/users.html"),
        adminNotes: resolve(__dirname, "src/pages/admin/notes.html"),
      },
    },
  },
  // Hapus proxy - kita akan pakai vercel dev
});
