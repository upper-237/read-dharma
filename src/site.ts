export const SITE = "闻思学记";
export const TAGLINE = "一个人的经论阅读、思考与学习随记";
export const VERSE = ["多闻能知法", "多闻能远恶", "多闻舍无义", "多闻得涅槃"];

/** 标签按这里的顺序显示。id 用在网址里，color 用于圆点和卡片左边线。 */
export const TAGS = [
  { id: "pramana", name: "因明量学", color: "#8a4b2a" },
  { id: "tenets", name: "宗义", color: "#6b7a3a" },
  { id: "abhisamaya", name: "现观", color: "#5f86a8" },
  { id: "madhyamaka", name: "中观", color: "#3f7f77" },
  { id: "abhidharma", name: "阿毗达磨", color: "#8c6a9c" },
  { id: "pramanavarttika", name: "释量论", color: "#b0762c" },
  { id: "lamrim", name: "道次第", color: "#a4553f" },
  { id: "sutra", name: "佛经", color: "#c09a3e" },
  { id: "history", name: "佛教史", color: "#5b6f8f" },
  { id: "notes", name: "随记", color: "#8b8172" },
];

/**
 * 留言服务（Twikoo）的地址，形如 https://xxx.netlify.app/.netlify/functions/twikoo
 * 留空时文章页不显示留言。这个地址本来就会出现在网页里，不是密钥；数据库连接字符串才是，不要写进仓库。
 */
export const COMMENTS_SERVER: string = 
  import.meta.env.PUBLIC_COMMENTS_SERVER ?? "https://twikoo-netlify-s0g6.netlify.app/.netlify/functions/twikoo";

/** 访问统计（GoatCounter）的接收地址。留空则不统计，“关于本站”也不显示相应说明。 */
export const ANALYTICS_SERVER: string = "https://read-dharma.goatcounter.com/count";

/** 站内链接，自动带上 base。 */
export const url = (path = "") => `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path}`;
