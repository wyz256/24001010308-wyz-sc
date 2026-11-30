# 小红书风格内容社区

- 学号：24001010308
- 姓名：王宇智
- 项目类别：自选

## 项目简介

以小红书内容社区为主题的全栈课程项目，围绕笔记信息流、话题标签、点赞收藏等社区场景搭建数据与接口。
前端使用原生 HTML / CSS / JavaScript 手写实现，不使用任何第三方库、框架或 CDN 链接；
后端采用 RESTful + MVC 风格，所有接口以 `/api/` 为前缀，固定监听 `9308` 端口，
并以 `express.static` 托管 `frontend/` 目录，支持所有跨域访问。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（canvas 飘雪背景动画） |
| 后端 | Node.js 24+、Express、CORS |
| 数据库 | MySQL 8（mysql2 驱动，凭据保存在 `backend/.env`） |

## 目录结构

```
.
├─ AGENTS.md                 开发规则
├─ readme.md                 项目说明
├─ start.bat                 一键启动后端服务
├─ wangyuzhi_prompt.md       提示词记录
├─ index.html                首页（项目信息 + 页面导航 + canvas 动画）
├─ .gitignore
├─ frontend/                 前端静态资源
│  ├─ database.html          数据库连接测试页
│  ├─ css/                   样式（wang_common.css、wang_index.css、wang_database.css）
│  ├─ js/                    脚本（wang_canvas_bg.js、wang_database.js）
│  ├─ fonts/                 iconfont 图标字体（iconfont.ttf）
│  └─ images/                图片资源（笔记封面、首页横幅、默认头像）
└─ backend/                  后端服务
   ├─ app.js                 服务入口（端口 9308）
   ├─ config/wang_db.js      MySQL 连接池
   ├─ routes/                路由层
   ├─ controllers/           控制器层
   ├─ .env                   数据库凭据（已被 .gitignore 排除）
   ├─ wang_interface.md      接口记录
   └─ wang_database.md       数据库记录
```

## 运行方式

1. 确认已安装 Node.js 24 及以上版本（推荐同时安装 cnpm）。
2. 双击根目录 `start.bat`，或在 `backend/` 目录执行：

```bash
cnpm i          # 首次运行安装依赖，失败可改用 npm i
node app.js     # 或 npm start
```

3. 浏览器访问 `http://localhost:9308/`。

## 页面

| 页面 | 说明 |
| --- | --- |
| `/`（根目录 `index.html`） | 社区首页：姓名、学号、项目名称、项目类别、页面导航、飘雪背景动画 |
| `/frontend/database.html` | 数据库连接测试：输入账号与密码，返回社区数据库连通结果 |

## 本地静态资源

全部资源已下载到本地，页面不引用任何 CDN。

| 目录 | 文件 | 说明 |
| --- | --- | --- |
| `frontend/fonts/` | `iconfont.ttf`、`iconfont.json` | 图标字体：从 iconfont（阿里巴巴矢量图标库）挑选的 16 个图标（首页、搜索、点赞、收藏、评论、发布、话题、关注、消息、我的、图片、数据库、分享、设置、返回、排序）生成的本地字体，配套 CSS 为 `frontend/css/wang_iconfont.css` |
| `frontend/images/` | `note_fashion_01.jpg`、`note_outfit_01.jpg`、`note_coffee_01.jpg`、`note_food_01.jpg`、`note_travel_01.jpg`、`note_beauty_01.jpg`、`note_home_01.jpg`、`note_dessert_01.jpg` | 小红书笔记封面图（时尚、穿搭、咖啡、美食、旅行、美妆、家居、甜点） |
| `frontend/images/` | `banner_lifestyle.jpg`、`avatar_default.jpg` | 首页横幅、默认头像 |

图片来源：Unsplash 免费可商用图库；图标字体来自 iconfont（阿里巴巴矢量图标库），均已下载到本地。

## 接口

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/health` | GET | 服务与数据库健康检查 |
| `/api/database/test` | POST | 使用传入账号测试 MySQL 连接 |

完整请求/响应示例见 [backend/wang_interface.md](backend/wang_interface.md)。
