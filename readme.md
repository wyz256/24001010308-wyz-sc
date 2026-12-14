# 小红书手机端模仿网站

- **姓名**：王宇智 | **学号**：24001010308 | **时间**：2026-12-07
- **大模型**：DeepSeek-V4.1-Flash
- **仓库**：https://github.com/wyz256/24001010308-wyz-sc
- **在线演示**：https://wyz256.github.io/24001010308-wyz-sc/（GitHub Pages，仅静态页面）

原生 HTML/CSS/JS 实现的移动端内容社区 + 电商市集，页面按 390px 手机宽度设计；
后端 Node.js + Express 提供 RESTful 接口，MySQL 存储数据，接口以 `/api` 为前缀。

---

## 技术架构

```
┌───────────────────── frontend/（16 个页面）────────────┐
│  原生 HTML/CSS/JS（无 Vue/React/jQuery/CDN）           │
│  ├─ index.html          首页（双列瀑布流 + 分类 Tab）   │
│  ├─ follow.html         关注页（关注的人 + 笔记流）     │
│  ├─ discover.html       发现页（搜索 + 分类筛选）       │
│  ├─ local.html          同城页（定位 + 附近笔记）       │
│  ├─ search.html         搜索页（历史记录 localStorage） │
│  ├─ market.html         市集页（商品瀑布流）            │
│  ├─ product-detail.html 商品详情（图集 + 购买栏）       │
│  ├─ note-detail.html    笔记详情（多图滑动 + 评论）     │
│  ├─ message.html        消息页（互动/系统/聊天）        │
│  ├─ profile.html        我的（抽屉菜单 + 笔记/收藏）    │
│  ├─ login.html          登录（Canvas 图形验证码）       │
│  ├─ register.html       注册                           │
│  ├─ ai-chat.html        「点点」AI 对话页               │
│  ├─ database.html       数据库连接测试                  │
│  ├─ admin-login.html    后台管理员登录                  │
│  ├─ admin.html          后台（笔记/分类/用户 + 仪表盘） │
│  ├─ css/  wang_common · wang_index · wang_mobile · iconfont │
│  ├─ js/   wang_index · wang_discover · wang_search · wang_ui │
│  │        wang_enhance · wang_canvas_bg · wang_admin · wang_database │
│  ├─ libs/  echarts.min.js · animate.min.css（已本地化）  │
│  ├─ fonts/ iconfont.ttf                                │
│  └─ images/ notes(48) · shop(22) · icons · avatar      │
└────────────────────────────────────────────────────────┘
                          ↓ express.static(frontend)
┌───────────────────── backend/ ─────────────────────────┐
│  Node.js + Express 5 + MySQL(mysql2) + bcryptjs + jwt   │
│  ├─ app.js            入口（端口 9308，全站支持跨域）    │
│  ├─ config/wang_db.js  mysql2 连接池                    │
│  ├─ utils/  wang_response · wang_jwt · wang_bcrypt      │
│  ├─ middleware/ wang_auth · wang_admin                  │
│  ├─ controllers/ 笔记/用户/分类/AI/健康检查/database    │
│  │              + admin/wang_admin（后台 CRUD + 统计）   │
│  ├─ routes/wang_api_route.js  统一挂载 25 个接口         │
│  ├─ .env               DB_* + JWT_SECRET + QINIU          │
│  ├─ wang_database.md   可重建数据库的完整 SQL           │
│  └─ wang_interface.md  26 个接口文档                    │
└────────────────────────────────────────────────────────┘
                          ↓ mysql2/promise
┌───────────────────── MySQL wang_site ──────────────────┐
│  wang_category(8) / wang_user(11) / wang_note(41)       │
└────────────────────────────────────────────────────────┘
                          ↓ 后端中转（需有效 Key + 外网）
┌──────────────────── 七牛云 AI 推理 ─────────────────────┐
│  qiniu/conatus-free  笔记摘要（/api/ai/summarize）      │
│                      小助手对话（/api/ai/chat）          │
│  API Key 仅存在于 backend/.env，前端不接触              │
└────────────────────────────────────────────────────────┘
```

---

## 本地运行 3 步

```bash
# 1. 准备数据库：新建库 wang_site，按顺序执行 backend/wang_database.md 中的 SQL
mysql -u root -p
#   > CREATE DATABASE wang_site DEFAULT CHARSET utf8mb4;
#   > USE wang_site;  然后粘贴 wang_database.md 里的建表 + INSERT 语句

# 2. 配置并启动后端（自动静态托管 frontend/）
cd backend
npm i            # 依赖安装（cnpm 优先）
node app.js      # http://localhost:9308

# 3. 打开页面
# 首页        http://localhost:9308/index.html
# 笔记详情    http://localhost:9308/note-detail.html?id=6
# 后台登录    http://localhost:9308/admin-login.html
# 后台管理    http://localhost:9308/admin.html
```

`backend/.env` 需包含：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`、`JWT_SECRET`、`SILICONFLOW_API_KEY`。
源码包内不包含真实的 `.env`，请先复制模板再填写：`copy backend\.env.example backend\.env`。
前端页面直接通过 `http://localhost:9308/xxx.html` 访问，无需额外起 nginx 或 vite。

---

## 默认账号

| 用途 | 用户名 | 密码 | is_admin |
|------|--------|------|----------|
| 管理员 | `admin` | `123456` | 1 |
| 普通用户 | `xiaomei` 等 10 人 | `123456` | 0 |

---

## API 接口清单（26 个，全部前缀 `/api`）

| 分组 | 方法与路径 | 说明 |
|------|-----------|------|
| 基础 | `GET /health` | 服务与数据库健康检查 |
| 基础 | `POST /database/test` | 数据库连接测试 |
| 用户 | `GET /user/captcha` | 图形验证码（SVG） |
| 用户 | `POST /user/register` | 注册（bcrypt 加密） |
| 用户 | `POST /user/login` | 登录，返回 JWT |
| 用户 | `GET /user/me` | 当前登录用户（需 token） |
| 笔记 | `GET /note/list` | 分页列表，支持 `category_id`、`scope` |
| 笔记 | `GET /note/detail?id=N` | 详情，浏览量 +1 |
| 笔记 | `GET /note/search?kw=` | 关键词搜索 |
| 分类 | `GET /category/list` | 分类及每个分类的笔记数 |
| AI | `POST /ai/summarize` | 后端中转大模型生成笔记摘要 |
| AI | `POST /ai/chat` | 「点点」多轮对话（messages 上下文） |
| 后台 | `GET/POST/PUT/DELETE /admin/note/*` | 笔记 CRUD（需 token + admin） |
| 后台 | `GET/POST/PUT/DELETE /admin/category/*` | 分类 CRUD |
| 后台 | `GET/POST/PUT/DELETE /admin/user/*` | 用户 CRUD |
| 后台 | `POST /admin/register` | 后台新增管理员 |
| 后台 | `GET /admin/stat/overview` | 仪表盘统计（柱状图 + 折线图数据） |

统一响应格式 `{ "code": 0, "msg": "...", "data": {} }`，`code = 0` 表示成功。
完整请求参数与返回示例见 [backend/wang_interface.md](backend/wang_interface.md)。

---

## 数据库

| 表 | 说明 | 测试数据 |
|----|------|----------|
| `wang_category` | 分类（穿搭、美食、旅行、家居、美妆等） | 8 条 |
| `wang_user` | 用户（bcrypt 密码、is_admin 标记） | 11 条 |
| `wang_note` | 笔记（标题、正文、图集、话题、点赞/收藏/浏览量） | 41 条 |

建表与初始化数据见 [backend/wang_database.md](backend/wang_database.md)，可仅凭该文件重建数据库。

---

## 扩展功能（5 项）

1. **AI 大模型能力**：笔记详情页「✨ AI 一键摘要」调用 `/api/ai/summarize`（≤120 字摘要），AI 对话页「点点」调用 `/api/ai/chat`（多轮上下文）；由后端中转七牛云 AI 推理限免模型 `qiniu/conatus-free`，主用不可用时自动降级到硅基流动与备用网关，Key 只在 `.env` 中
2. **Canvas 粒子背景**：全站背景粒子 + 鼠标吸引 + 粒子连线 + 品牌红水印，纯原生 `requestAnimationFrame`
3. **Canvas 图形验证码**：登录/注册页本地生成 4 位验证码（干扰线 + 干扰点 + 随机旋转），5 分钟过期
4. **瀑布流无限加载**：双列瀑布流 + `IntersectionObserver` + 骨架屏 + 图片懒加载 + 下拉刷新
5. **后台数据看板**：ECharts 柱状图（各分类笔记数）+ 折线图（近 7 天新增），数据来自 `/api/admin/stat/overview`

---

## 已知限制

- `backend/.env` 中的 `QINIU_API_KEY` 已配置并通过实测（`provider: qiniu`）；限免模型 `qiniu/conatus-free` 活动期至 2026-12-31，到期或额度用尽后接口自动降级到备用网关
- GitHub Pages 只能托管静态文件，在线地址用于查看页面结构，接口需本地启动后端
- 点赞、收藏、关注目前为前端交互反馈，尚未落库；消息页为静态展示
- AI 能力依赖外网，完全离线时返回兜底文案
- 移动端适配覆盖 390—430px，平板与折叠屏未逐档测试

---

## 记录文件

| 文件 | 内容 |
|------|------|
| `wangyuzhi_prompt.md` | 每次开发指令（时间 \| 提示词 \| 大模型） |
| `backend/wang_interface.md` | 接口路径、参数、响应示例 |
| `backend/wang_database.md` | 建表 / 改表 / 测试数据 SQL |
| `AGENTS.md` | 开发规范（命名、注释、记录格式） |

---

## Git 提交记录

按 feat / fix / docs 分阶段推进，完整记录见 `git log --oneline`。最近 10 次提交：

```

docs: 追加提示词记录
fix(frontend): 笔记详情页话题兜底改为按分类生成，避免图文不符
docs: 同步提示词记录与 README 数据说明
feat: 页面全宽自适应与内容扩充，笔记/商品详情页改版
feat(frontend): 个人中心私密/合集页签实现空状态与切换，统一子Tab选中下划线
fix(frontend): 统一关注/发现/同城顶部AI与搜索图标，修正搜索页底部提问区宽度溢出
fix(frontend): 商品详情页改为容器内滚动，修复桌面宽度下内容被裁切无法下滑
feat(frontend): 市集商品下滑分页加载，商品扩充至20件并同步详情页
feat(frontend): 搜索页改版为猜你想搜样式，市集支持商品关键词搜索
fix(frontend): 市集搜索占位文案与商品改为一致内容
```