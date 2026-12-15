import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://shenfo.laifuyou.com",
  output: "static",
  // 路由重名和内容集合里的重复 id 都让构建失败，不静默覆盖。
  prerenderConflictBehavior: "error",
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },
});
