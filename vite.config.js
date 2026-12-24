import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Relative paths let the site run from any folder, such as GitHub Pages.
export default defineConfig({ base: "./", plugins: [react()] });
