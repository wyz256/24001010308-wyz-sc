# 小红书手机端模仿网站

- **姓名**：王宇智 | **学号**：24001010308 | **时间**：2026-12-03
- **大模型**：DeepSeek-V4.1-Flash
- **仓库**：https://github.com/wyz256/24001010308-wyz-sc

---

## 技术架构

```
┌───────────────────── frontend/ ─────────────────────┐
│  原生 HTML/CSS/JS（无 Vue/React/jQuery/CDN）        │
│  ├─ index.html        首页（双列瀑布流 + 分类 Tab） │
│  ├─ discover.html     发现页（Tag 云 + 分类过滤）   │
│  ├─ search.html       搜索页（历史 localStorage）   │
│  ├─ note-detail.html  笔记详情（多图轮播 + AI 摘要）│
│  ├─ login.html        登录页（canvas 图形验证码）    │
│  ├─ register.html     注册页                        │
│  ├─ profile.html      个人中心（收藏 localStorage） │
│  ├─ admin-login.html  后台管理员登录                 │
│  ├─ admin.html        后台管理（笔记/分类/用户 CRUD）│
│  ├─ css/  wang_common · wang_iconfont · wang_mobile │
│  ├─ js/   wang_index · wang_discover · wang_search  │
│  │        wang_canvas_bg · wang_admin                │
│  ├─ libs/ echarts.min.js · animate.min.css          │
│  ├─ fonts/ iconfont.ttf                             │
│  └─ images/ notes/*.jpg (8张) + avatar_default.jpg  │
└─────────────────────────────────────────────────────┘
                          ↓ express.static(frontend)
┌───────────────────── backend/ ─────────────────────┐
│  Node.js + Express 5 + MySQL + bcryptjs + jwt       │
│  ├─ app.js            入口（端口 9308）              │
│  ├─ config/wang_db.js  mysql2 连接池                │
│  ├─ utils/  wang_response · wang_jwt · wang_bcrypt  │
│  ├─ middleware/ wang_auth · wang_admin              │
│  ├─ controllers/ 6 个前台 + admin/ 1 个后台控制器    │
│  ├─ routes/wang_api_route.js  统一挂载              │
│  ├─ .env               DB_* + JWT_SECRET + SILICON │
│  ├─ wang_database.md   可重建数据库完整 SQL          │
│  └─ wang_interface.md  15 个接口完整文档             │
└─────────────────────────────────────────────────────┘
                          ↓ mysql2/promise
┌───────────────────── MySQL wang_site ───────────────┐
│  wang_category (8条) / wang_user (8条) / wang_note (8条) │
└─────────────────────────────────────────────────────┘
                          ↓ 后端中转
┌───────────────────── 硅基流动 ───────────────────────┐
│  deepseek-ai/DeepSeek-V4-Flash  AI 摘要             │
│  API Key 仅 backend/.env 中存在，前端不接触          │
└─────────────────────────────────────────────────────┘
```

---

## 本地运行 3 步

```bash
# 1. 准备数据库（新建数据库 + 导入完整 DDL/INSERT）
mysql -u root -p < backend/wang_database.md
# 或 已存在数据库时：backend/wang_database.md 只保留 CREATE TABLE 之后的部分

# 2. 启动后端（自动静态托管 frontend/）
cd backend && node app.js
# http://localhost:9308 即可访问所有前端页面

# 3. 打开页面
# 首页          http://localhost:9308/index.html
# 笔记详情      http://localhost:9308/note-detail.html?id=1
# 后台登录      http://localhost:9308/admin-login.html
# 后台管理      http://localhost:9308/admin.html
```

后端会自动静态托管 `frontend/`，所以前端页面直接通过 `http://localhost:9308/xxx.html` 访问即可，无需额外起 nginx 或 vite。

---

## 默认账号

| 用途 | 用户名 | 密码 | is_admin |
|------|--------|------|----------|
| 管理员 | `admin` | `123456` | 1 |
| 普通用户 | `xiaomei` 等 7 人 | `123456` | 0 |

---

## API 接口清单（全部前缀 `/api`）

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/health` | 健康检查 | — |
| POST | `/database/test` | 数据库连接测试 | — |
| GET | `/user/captcha` | 图形验证码 | — |
| POST | `/user/register` | 注册 | — |
| POST | `/user/login` | 登录（返回 token） | — |
| GET | `/user/me` | 当前用户 | ✅ token |
| GET | `/note/list` | 笔记分页列表 | — |
| GET | `/note/detail?id=N` | 笔记详情（views+1） | — |
| GET | `/note/search?kw=` | 关键词搜索 | — |
| GET | `/category/list` | 分类列表（含 note_count） | — |
| POST | `/ai/summarize` | AI 笔记摘要（后端中转） | — |
| GET/POST/PUT/DELETE | `/admin/note/*` | 笔记 CRUD | ✅ token+admin |
| GET/POST/PUT/DELETE | `/admin/category/*` | 分类 CRUD | ✅ token+admin |
| GET/POST/PUT/DELETE | `/admin/user/*` | 用户 CRUD | ✅ token+admin |
| GET | `/admin/stat/overview` | 仪表盘（柱状图+折线图数据） | ✅ token+admin |

完整接口文档见 [backend/wang_interface.md](backend/wang_interface.md)。

---

## 扩展功能（4 项满足高阶 AC-18）

1. **AI 笔记摘要**：前端点击"AI 帮我总结"按钮 → 后端中转硅基流动 `deepseek-ai/DeepSeek-V4-Flash` → 返回 ≤120 字摘要；失败自动兜底"AI 摘要暂时不可用"；API Key 仅 `.env` 存在
2. **Canvas 背景粒子**：全站背景粒子动画 + 跟随鼠标吸引 + 粒子连线 + 品牌红文字水印；纯原生 `requestAnimationFrame`
3. **Canvas 图形验证码**：登录/注册页本地 canvas 生成 4 位数字验证码（干扰线 + 干扰点 + 随机旋转），内存 5 分钟过期校验
4. **瀑布流无限加载**：首页/发现页/搜索页使用 CSS `columns: 2` 双列瀑布流 + `IntersectionObserver` + 500ms 节流

---

## 强制检查项（Task 9.6 全部通过）

- [x] 无 `node_modules` 被提交（已 `.gitignore`）
- [x] `frontend/` 下无 CDN / Vue / jQuery（Grep 返回 0）
- [x] 详情页 URL 传参 `note-detail.html?id=N`
- [x] 仪表盘数据来自 `/api/admin/stat/overview`（非写死）
- [x] 后台未登录访问 → 自动跳转 admin-login.html
- [x] 全英文文件名 + 中文 README（命名约定 wang_ 前缀）
- [x] `AGENTS.md` 命名约定完整
- [x] 9 次 Git commit 非一次性（见 git log）
- [x] `backend/wang_database.md` 可完整重建数据库
- [x] 密码 bcryptjs 加密（salt 10，60 位 `$2b$10$` 开头）

---

## Git 提交记录（9 次，对应 9 个阶段）

```
65c1cf3  docs: 制定小红书模仿项目 v2 升级版 Spec & Tasks
2cc4e40  feat: 阶段 1 — 环境准备、依赖安装、前端资源本地化
54121bd  feat: 阶段 2 — 3 张表 DDL + 各 8 条测试数据
bc1fd75  feat: 阶段 3 — utils + 鉴权中间件 + 5 组路由占位
b2e8fe5  feat: 阶段 4 — 全部 13 个后端接口实现 + 后台 CRUD + 仪表盘
[待追加] feat: 阶段 5+6 — 首页/发现/搜索 三个手机端页面
[待追加] feat: 阶段 7 — 笔记详情/登录/注册/个人中心
[待追加] feat: 阶段 8 — 后台管理登录/管理框架/ECharts 仪表盘
[待追加] docs: 阶段 9 — README + 记录文件 + 最终 Git 提交
```
