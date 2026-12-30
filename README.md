# 闻思学记

一个人的经论阅读、思考与学习随记。

网站用 [Astro](https://astro.build) 生成，推送到 `main` 后自动发布到 <https://upper-237.github.io/read-dharma/>。设计规范见 [DESIGN.md](DESIGN.md)。

## 写一篇新文章

在 `src/content/posts/` 新建一个 `.md` 文件。文件名就是网址，用小写英文或梵文术语，不用拼音。例如 `path-of-seeing.md` 对应 `/posts/path-of-seeing/`。

```markdown
---
title: 题目
subtitle: 副题，可省略
date: 2027-01-05
excerpt: 摘要，显示在首页卡片上。
note: 体例说明，可省略。例如“按语为自撰，问答由某 AI 作答”
tags: [中观, 随记]
chapters:
  一: { short: 目次里用的短章名, tags: [宗义] }
---

## 引言：为什么写这篇

正文。一段一空行。

## 一、第一章的题目
```

- **标签**只能用 `src/site.ts` 里列出的，写错会在构建时报错。要加新标签，在那里添一行，`id` 用英文或梵文术语。
- **chapters** 可省略。`short` 用于目次；`tags` 把这一章单独归入某个标签，读者筛选时能直接跳到这一章。左边的键是章次（一、二、引言、问一……），没有章次的章用完整题目。
- 题目、摘要里如果有英文冒号加空格，要用引号把整句括起来。
- 提交到仓库的内容都是公开的，草稿请先放在仓库外面。

### 正文写法

| 要什么 | 怎么写 |
|---|---|
| 注释 | 正文写 `[^three-turnings]`，文末写 `[^three-turnings]: 注释内容`。编号自动生成，宽屏显示在页边 |
| 文献编号 | 文末用列表写 `- **〔01〕书名**……`，正文里的 `〔01〕` 会自动链接过去 |
| 颂文、引文 | 行首加 `> ` |
| 梵文、藏文转写 | `*svabhāva*`，显示为斜体 |
| 藏文 | 直接写，字体自动切换 |
| 按语 | 前后各空一行，用 `<div class="author-note">` 和 `</div>` 包起来 |
| 凡例、说明 | `<p class="remark">说明文字</p>` |
| 文中的 `<` | 写成 `\<`，否则会被当成 HTML 标签 |

“关于本站”的文字在 `src/content/about.md`，直接修改即可。

## 本地预览

需要 Node 22.23.4 以上。

```bash
npm install
```

```bash
npm run dev
```

然后打开 <http://localhost:4321/read-dharma/>。发布前可用 `npm run build` 检查一遍。

## 首次发布

1. 仓库所有者在 GitHub 的 Settings → Pages 里，把 Source 设为 **GitHub Actions**。
2. 推送到 `main`。之后每次推送都会自动发布，进度在仓库的 Actions 页。
