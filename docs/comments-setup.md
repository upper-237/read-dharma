# 给静态博客加一个留言框：Twikoo + Netlify + MongoDB Atlas

这份教程记录「闻思学记」的留言框是怎么做的，照着做可以给自己的静态博客也加一个。成品见[那烂陀一文的末尾](https://upper-237.github.io/read-dharma/posts/nalanda/#comments)。

做好之后：读者填个昵称就能留言，不用注册；留言经站长审核后才公开；三个服务都用免费版。

> 各网站的界面以 2026 年 12 月为准，按钮名称以后可能会变。

## 一、用了什么

博客放在 GitHub Pages 上，它只能提供写好的网页，自己存不了留言，所以要另外接三样东西：

| 组成 | 用的是 | 负责什么 |
|---|---|---|
| 留言框（前端） | [Twikoo](https://twikoo.js.org) 的网页部分 | 在文章末尾显示输入框和留言列表 |
| 留言服务（后端） | Twikoo 的云函数，运行在 [Netlify](https://www.netlify.com) | 接收留言、审核、管理员登录 |
| 数据库 | [MongoDB Atlas](https://www.mongodb.com/atlas) | 保存留言和配置 |

Twikoo 是现成的开源留言系统，前端和后端都由它提供。我们做的是把它部署起来，再接进网站、调好样式。

```mermaid
flowchart LR
  A[读者的浏览器] -->|打开文章| B[GitHub Pages<br>博客网页]
  A -->|读取、提交留言| C[Netlify<br>Twikoo 云函数]
  C -->|存取| D[(MongoDB Atlas<br>数据库)]
```

浏览器不直接连数据库，数据库的密码只存在 Netlify 里，读者看不到。

**为什么选 Twikoo**：另一个常见的选择 giscus 更省事，但读者必须有 GitHub 账号。来看学佛笔记的朋友多半没有，所以选了填昵称就能留言的 Twikoo。

## 二、开始之前

需要一个 GitHub 账号，再准备好密码管理器，用来保存下面两个密码：

| 密码 | 用途 | 填在哪里 |
|---|---|---|
| 数据库用户的密码 | 让 Netlify 连接数据库 | 只填在 Netlify 的环境变量里 |
| Twikoo 管理密码 | 站长登录后审核留言 | 只在留言框的管理面板里输入 |

**这两个密码都不要写进代码仓库，也不要发给别人。** 仓库是公开的，写进去就等于公布了。

## 三、建数据库（MongoDB Atlas）

1. 打开 <https://www.mongodb.com/cloud/atlas/register> 注册账号。
2. 创建一个**免费**集群（Free，也叫 M0）。区域可选 AWS / Oregon (us-west-2)，这是 Twikoo 官方文档的建议。
3. 添加数据库用户：左侧 **Security** 下点 **Database & Network Access**，在 **Database Users** 里点 **Add New Database User**。
   - 认证方式选 Password，密码用自动生成的，马上存进密码管理器。
   - 权限选 **Atlas Admin**，点 **Add User**。
4. 允许 Netlify 连接：在同一页的 **IP Access List** 点 **Add IP Address**，填 `0.0.0.0/0`，点 **Confirm**。
5. 复制连接字符串：左侧点 **Clusters**，在集群上点 **Connect**，选 **Drivers**。得到的字符串像这样：

   ```text
   mongodb+srv://<用户名>:<密码>@cluster0.xxxxx.mongodb.net/?后面保持原样
   ```

6. 把用户名和密码换成第 3 步的，**尖括号也要去掉**。

要留意两点：

- `0.0.0.0/0` 表示任何地址都可以尝试连接。Netlify 的出口地址不固定，只能这样设，所以密码一定要用自动生成的，不要自己起一个短的。
- 这里的用户名是 **Database Users 列表里的那个**，不是登录 MongoDB 网站的邮箱。

## 四、部署留言服务（Netlify）

1. 打开 <https://github.com/twikoojs/twikoo-netlify>，点右上角的 **Fork**，复制一份到自己的 GitHub 账号下。
2. 打开 <https://app.netlify.com>，选择用 **GitHub** 登录。
3. 打开 <https://app.netlify.com/start> 导入已有项目：选 GitHub，按提示授权，再选中刚才 Fork 的 `twikoo-netlify`。
4. **先别点部署**，在设置页找到 **Environment variables**，添加一个变量：

   | Key | Value |
   |---|---|
   | `MONGODB_URI` | 第三节得到的完整连接字符串 |

   这是项目自己的变量，免费版就能用。团队设置里也有一处环境变量，那是付费功能，不用管。

5. 其他选项保持默认，点 **Deploy**。
6. 把项目改为公开：进入 **Project configuration → General → Visitor access → Project visibility**，把 production 设为 **Public**。从 2026 年 7 月 28 日起，新团队的项目默认是私有的，不改的话读者会被要求登录。
7. 打开项目网址，看到“Twikoo 云函数运行正常”就成功了。

留言服务的地址是项目网址加上一段固定的路径。本站的是：

```text
https://twikoo-netlify-s0g6.netlify.app/.netlify/functions/twikoo
```

这个地址会出现在网页代码里，可以公开。

**公开之后请马上做第五、六节，设好管理密码。** 在设好之前，谁先打开管理面板，谁就能设。

## 五、把留言框接进网站

### 最简单的接法

不管用什么工具建站，在文章模板的末尾加上这几行就能用，地址换成自己的：

```html
<div id="twikoo"></div>
<script src="https://cdn.jsdelivr.net/npm/twikoo@2.0.23/dist/twikoo.min.js"></script>
<script>
  twikoo.init({
    envId: "https://你的项目.netlify.app/.netlify/functions/twikoo",
    el: "#twikoo",
    lang: "zh-CN",
  });
</script>
```

### 本站的接法

本站用 [Astro](https://astro.build) 生成，把 Twikoo 作为依赖装进项目，不从别的网站加载脚本：

```bash
npm install twikoo
```

相关文件有这几个：

| 文件 | 作用 |
|---|---|
| [`src/site.ts`](../src/site.ts) | `COMMENTS_SERVER` 填服务地址，留空则全站不显示留言 |
| [`src/components/Comments.astro`](../src/components/Comments.astro) | 留言区的标题、说明和占位文字 |
| [`src/scripts/comments.js`](../src/scripts/comments.js) | 载入 Twikoo，处理连接失败 |
| [`src/pages/posts/[id].astro`](../src/pages/posts/%5Bid%5D.astro) | 在每篇文章末尾放上留言区 |
| [`src/styles/global.css`](../src/styles/global.css) | `.comments` 开头的样式，让配色跟随网站 |
| [`src/content/about-comments.md`](../src/content/about-comments.md) | “关于本站”里的隐私说明 |

比起最简单的接法，多做了三件事：

- **快滚动到文末才载入**，不拖慢正文。用的是浏览器自带的 `IntersectionObserver`。
- **先检查服务能否连上**。连不上就显示“留言暂时载入不了，不影响阅读正文”和重试按钮，不留一个坏掉的输入框。
- **每篇文章的留言用固定的路径区分**，例如 `/posts/nalanda/`。以后换域名，旧留言仍然对得上。文章的文件名改了，路径也会变，旧留言就不再显示。

## 六、设管理密码，开启审核

1. 在网页里打开留言区，点右下角的**小齿轮**，设置管理密码。
2. 进入**导入**，源系统选 **Twikoo (JSON)**，选中仓库里的 [`comments-config.json`](../comments-config.json)，点**导入配置**（不是“导入评论”）。

用在自己的网站上，导入前要先改掉文件里的 `SITE_NAME`、`SITE_URL`、`CORS_ALLOW_ORIGIN` 和 `GRAVATAR_CDN`。也可以不导入，在**配置管理**里逐项填写。主要的几项是：

| 配置 | 本站的值 | 作用 |
|---|---|---|
| `AKISMET_KEY` | `MANUAL_REVIEW` | 所有留言先进入待审核 |
| `HIDE_SPAM` | `true` | 审核通过前，其他人看不到 |
| `DISPLAYED_FIELDS` | `nick,mail` | 只显示昵称和邮箱两栏 |
| `REQUIRED_FIELDS` | `nick` | 只有昵称必填 |
| `CORS_ALLOW_ORIGIN` | 网站的域名 | 其他网站的网页不能调用这个服务 |
| `GRAVATAR_CDN` | 本站的法轮图标 | 头像用自己的图，不向第三方请求 |

`CORS_ALLOW_ORIGIN` 只写到域名为止，后面不带路径，例如 `https://upper-237.github.io`。填错的话留言框会连不上。

## 七、检查一遍

1. 换一个浏览器，或者用无痕窗口，发一条测试留言，应该显示“审核中”。
2. 再开一个新的无痕窗口看同一篇文章，应该**看不到**这条留言。
3. 点小齿轮登录，在**评论管理**里点“显示”，再刷新那个无痕窗口，这时应该能看到。
4. 删除测试留言。

## 八、平时怎么管

- **审核**：在任意文章的留言区点小齿轮，登录后进入“评论管理”，点“显示”或“删除”。本站没有设置新留言提醒，需要自己隔几天看一次。
- **备份**：管理面板的“导出”可以把留言存成文件，建议偶尔做一次。
- **升级**：在 Netlify 重新部署一次，后端会装上最新版；前端在项目里运行 `npm install twikoo@latest`。两边最好一起升级。

### 免费额度

| 服务 | 免费额度 | 用完或闲置会怎样 |
|---|---|---|
| Netlify | 每月 300 积分，部署一次用 15 | 服务暂停到下个周期，不扣费；博客正文不受影响 |
| MongoDB Atlas | 0.5 GB | **连续 30 天没有任何连接会自动暂停**，提前 7 天发邮件提醒 |

- 发新文章不经过 Netlify，不花积分。Netlify 的 AI 助手很耗积分，尽量不用。
- 只要有人翻到留言区，就算一次数据库连接。如果博客很久没人看，自己去打开一下留言区就行。收到 MongoDB 的暂停提醒时也这样做。

## 九、遇到过的问题

| 现象 | 原因 | 解决 |
|---|---|---|
| 项目网址显示 `bad auth` | 数据库用户名或密码不对 | 在 Atlas 重新生成密码，更新 `MONGODB_URI`，再重新部署 |
| 改了 `MONGODB_URI` 还是 `bad auth` | 没有重新部署，或者填错了输入框 | 每个部署环境各有一个输入框，正式站点用的是 **Live app (Production)**，留空会沿用旧值 |
| 找不到重新部署的按钮 | 界面改版 | 进入最近一次部署的详情，点 `···`，选 **Retry with latest branch commit** |
| 读者打开时要求登录（401） | 项目是私有的 | 见第四节第 6 步，把 production 改为 Public |
| 密码正确却连不上 | 密码里有 `@`、`:`、`/`、`#` 等符号 | 换成只有字母和数字的密码 |
| 不小心把连接字符串贴到了别处 | 密码已经泄露 | 立刻在 Atlas 换新密码，更新 Netlify 后重新部署 |

## 十、读者的隐私

有了留言，就在保存读者的信息，应当如实告诉读者。本站写在[“关于本站”](https://upper-237.github.io/read-dharma/about/#comments-privacy)里：

- 昵称公开显示；邮箱选填，不显示，但它的 MD5 摘要会随留言公开。
- 系统会记录 IP 地址和浏览器信息，用来防止垃圾留言。
- 数据由 Netlify 和 MongoDB Atlas 处理和保存。

## 参考

- [Twikoo 文档：云函数部署](https://twikoo.js.org/backend.html)、[MongoDB Atlas](https://twikoo.js.org/mongodb-atlas.html)
- [Netlify：积分怎么算](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/)、[项目可见性](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/)
- [MongoDB Atlas：免费集群的限制](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/)、[暂停与恢复](https://www.mongodb.com/docs/atlas/pause-terminate-cluster/)
