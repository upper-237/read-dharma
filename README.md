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

## 留言

文章末尾的留言用 [Twikoo](https://twikoo.js.org)，服务部署在 Netlify，数据存在 MongoDB Atlas。搭建过程见[留言框教程](docs/comments-setup.md)。

- **开关**：地址填在 `src/site.ts` 的 `COMMENTS_SERVER`，留空则全站不显示留言。
- **审核**：先审后发。在任意文章的留言区点小齿轮，用管理密码登录，在“评论管理”里点“显示”即公开，点“删除”即删除。
- **配置**：`comments-config.json` 是推荐配置。在管理面板的“导入”里，源系统选 Twikoo，选中这个文件，点“导入配置”。
- **不要写进仓库**：数据库连接字符串和管理密码。
- **说明文字**：读者看到的隐私说明在 `src/content/about-comments.md`。

## 访问统计

用 [GoatCounter](https://www.goatcounter.com)，数字在 <https://read-dharma.goatcounter.com> 登录后查看，不在网站上显示。

- **怎么算**：同一个人短时间内反复打开同一篇，只算一次。
- **不统计自己**：打开 <https://upper-237.github.io/read-dharma/#toggle-goatcounter>，这个浏览器以后就不计入；再打开一次恢复。每个浏览器要各做一次。
- **开关**：地址填在 `src/site.ts` 的 `ANALYTICS_SERVER`，留空则不统计。本地预览不计入。
- **说明文字**：读者看到的隐私说明在 `src/content/about-analytics.md`。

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
