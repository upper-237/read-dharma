import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkCjkFriendly from "remark-cjk-friendly";
import rehypeRaw from "rehype-raw";
import rehypeArticle from "./src/lib/rehype-article.mjs";
import subsetFonts from "./src/lib/subset-fonts.mjs";

export default defineConfig({
  site: "https://upper-237.github.io",
  base: "/read-dharma",
  markdown: {
    syntaxHighlight: false,
    processor: unified({
      smartypants: false, // 中文引号照原文，不自动替换
      remarkPlugins: [remarkCjkFriendly],
      rehypePlugins: [rehypeRaw, rehypeArticle],
    }),
  },
  integrations: [subsetFonts()],
});
