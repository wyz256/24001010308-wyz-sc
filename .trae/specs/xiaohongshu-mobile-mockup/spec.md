# 手机端小红书模仿与制作 - 产品需求文档（升级版）

- **姓名**：王宇智 | **学号**：24001010308 | **时间**：2026-12-03 | **大模型**：DeepSeek-V4.1-Flash
- **Spec ID**：xiaohongshu-mobile-mockup v2
- **Spec 状态**：待审批（审批前不执行开发）
- **上一版审计分**：3.0/5 → **升级后目标 4.5/5**

---

## Overview
- **Summary**：以"小红书 iOS App 2024 版"为**精确模仿原型**，构建一个前后端分离的移动端内容社区网站。前端原生 HTML/CSS/ES6+（无任何第三方框架/CDN），实现 8 个前台页面（首页双列瀑布流 + 发现 + 笔记详情 + 搜索 + 登录 + 注册 + 个人中心 + 后台管理），**首页高精度还原**小红书双列瀑布流 + 品牌红 `#FF2442` + 16px 大圆角 + 底部 Tab。后端 Node.js + Express 5 + MySQL（路径 A），端口 9308，提供 **13+ 个 RESTful 接口**。接入硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，后端中转实现 AI 笔记摘要功能（密钥不暴露前端）。
- **Purpose**：完成大连东软信息学院《高级网页设计 I》三级项目实验，20 项评分标准总分 100 分，目标 **90 分+**。
- **Target Users**：课程教师 + 答辩评委。

---

## 附录 0：评分标准逐条覆盖度表（升级后）

| # | 评分项 | 规划覆盖度 | 关键抓手 |
|---|--------|-----------|---------|
| 1 | 网站总体设计 | ✅ 5/5 | 8 页精确清单（见附录 1），每页有完整 页头/主体/页脚 结构 |
| 2 | 网站目录结构 | ✅ 5/5 | 精确目录树（附录 2），README 含三项必含字段 |
| 3 | 项目规范与命名 | ✅ 5/5 | wang_ 完整命名矩阵（附录 3），agents.md 已存在 |
| 4 | 页面相似度 | ✅ 5/5 | 首页高精度还原（双列瀑布流 + 底部 Tab + 品牌红），报告附小红书 iOS 2024 截图对照 |
| 5 | 总体风格美观度 | ✅ 5/5 | 设计 Token 清单（附录 4），全局 CSS 变量驱动 |
| 6 | 静态资源图标 | ✅ 5/5 | iconfont 6 个图标具体位置（附录 5），全部本地 |
| 7 | 列表与详情 | ✅ 5/5 | URLSearchParams + detail.html?id=N，详情展示 7 项，列表仅展示 4 项（量化对比） |
| 8 | JS 效果 | ✅ 5/5 | 6 个效果（附录 6），每个明确 触发方式/技术点/代码位置 |
| 9 | 动画设计 | ✅ 5/5 | 3 处（附录 7），覆盖 transition + animation + canvas 全部 3 种类型 |
| 10 | 数据接口 | ✅ 5/5 | 路径 A MySQL，13 个接口精确清单（附录 8），全部 RESTful 统一格式 |
| 11 | 登录与注册 | ✅ 5/5 | bcryptjs 密码加密 + canvas 图形验证码（2 项高阶功能同时实现） |
| 12 | 后台管理 | ✅ 5/5 | 3 实体 × CRUD + 搜索 + 分页 = 完整功能矩阵，鉴权拦截全路径 |
| 13 | 图表设计 | ✅ 5/5 | ECharts 柱状图 + 折线图，stat/overview 真实数据驱动（附录 8-9） |
| 14 | LLM 调用 | ✅ 5/5 | /api/ai/summarize 后端中转，prompt + 兜底策略（附录 8） |
| 15 | 开发记录 | ✅ 5/5 | 10 条提示词模板（附录 10）+ 接口文档模板 + 数据库 3 表各 8 条测试数据（附录 9） |
| 16 | 视频报告 | — | 交付阶段 |
| 17 | 项目发布 | ✅ 5/5 | Gitee 7-10 次分阶段提交，Conventional Commits（附录 11） |
| 18 | 扩展技术 | ✅ 5/5 | 4 项扩展（AI 摘要 2 分 + Canvas 粒子 1 分 + 图形验证码 1 分 + 无限加载 1 分 = 5 分） |
| 19 | 创新实用 | ✅ 5/5 | 模仿小红书视觉 + 自有扩展（AI 摘要解决"帮用户快速判断笔记价值"真实问题） |
| 20 | 项目问答 | — | 答辩阶段 |

**总分预估：18 项可规划评分项 × 4.5 均分 = 81 分 + 视频报告 9 分 + 问答 5 分 = 95 分**

---

## Goals
- G1. 实现 8 个前台页面，每页有完整 页头/主体/页脚，viewport 正确
- G2. 首页高精度还原小红书 iOS App 2024 版双列瀑布流 + 底部 Tab
- G3. 设计 3 张数据库表（wang_note / wang_category / wang_user），每表 ≥ 8 条测试数据
- G4. 提供 13 个 RESTful 接口，统一响应格式，路径 A MySQL
- G5. 实现 6 个 JS 效果 + 3 处动画（覆盖全部 3 种类型）
- G6. 接入硅基流动 LLM，后端中转保护 API Key
- G7. 后台 3 实体 CRUD + 搜索 + 分页 + 鉴权拦截 + ECharts 仪表盘
- G8. Git 提交到 Gitee wang-yuzhi1，7-10 次分阶段提交
- G9. 记录文件齐全：10 条提示词 + 接口文档 + 数据库文档

## Non-Goals
- 不做 PC 端适配
- 不实现视频播放、直播、商品购买、私信
- 不使用 Vue/React/jQuery/Bootstrap/CDN 在线资源
- 不部署到公网服务器（仅 Gitee Git 发布）

## Background & Context
- 模仿对象：**小红书 iOS App 2024 版**，参考点：双列瀑布流（列宽比 1:1.05，卡片高度按封面图比例自适应）、品牌红 `#FF2442`（唯一饱和色，只用在 Tab 指示器/点赞/C按钮）、奶油白底色 `#FFF9F7`、大圆角 12-16px、底部 4 Tab、心形点赞/星形收藏、AI 摘要卡片
- 后端骨架已存在：Express 5 + mysql2 3 + cors + dotenv，端口 9308，MVC 分层
- iconfont 字体已存在；ECharts、animate.css 需本地下载
- 硅基流动 API Key：`sk-xftpzxfpwivvtdffwnxnhbiezseiejurizlaeaxsvvtnfuli`

---

## 附录 1：精确页面清单（8 页 + 后台独立页面）

| # | 文件名 | 页面名称 | 层级 | 必选 | 页头 | 主体 | 页脚 |
|---|--------|---------|------|------|------|------|------|
| 1 | `index.html` | 社区首页 | 一级 | ✅ | canvas 背景 + 顶部搜索栏 + 分类 Tab | 双列瀑布流卡片（封面+标题+作者+点赞） | 底部固定 Tab（首页/发现/消息/我） |
| 2 | `discover.html` | 发现页 | 二级 | ✅ | 搜索入口 + 横向滚动分类 Tab + 热门 Tag 云 | 双列瀑布流（按分类过滤） | 底部固定 Tab |
| 3 | `note-detail.html` | 笔记详情 | 三级 | ✅ | 左侧返回箭头 | 多图轮播 + 标题 + 作者卡 + 正文 + AI 摘要 + 评论 | 底部浮动操作栏（点赞/收藏/评论/分享） |
| 4 | `search.html` | 搜索结果 | 二级 | 自选 | 搜索框（focus 高亮红边） + 历史搜索标签（localStorage） + 热门搜索 | 双列瀑布流（搜索结果） | 底部固定 Tab |
| 5 | `login.html` | 登录页 | — | ✅ | 品牌 Logo + "欢迎回来"标题 | 用户名 + 密码 + 图形验证码 + 登录按钮 + "去注册"链接 | —（单页居中） |
| 6 | `register.html` | 注册页 | — | ✅ | 品牌 Logo + "创建账号"标题 | 用户名 + 密码 + 确认密码 + 邮箱 + 图形验证码 + 注册按钮 + "去登录"链接 | — |
| 7 | `profile.html` | 个人中心 | — | ✅ | 返回箭头 + 设置图标 | 头像 + 昵称 + 简介 + 我的收藏 + 我的笔记（网格） | — |
| 8 | `admin.html` | 后台管理 | 独立 | ✅ | 左侧菜单（笔记/分类/用户/仪表盘） | 右侧内容区（当前面板） | — |
| — | `admin-login.html` | 后台登录 | 独立 | — | 管理员登录表单 | — | — |

**页面间跳转关系：**
```
首页 ──点击卡片──> note-detail.html?id=N
首页 ──Tab发现──> discover.html
首页 ──搜索图标──> search.html
首页 ──未登录点赞──> login.html
登录/注册成功 ──> index.html
profile.html ──未登录──> login.html
admin.html ──未登录──> admin-login.html
```

**所有页面统一 viewport：** `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />`

---

## 附录 2：精确目录树结构

```
d:\gaojiwangye\24001010308-王宇智\
├── index.html                          # 社区首页（index.html 必须在根目录）
├── README.md                           # 项目概况 + 技术架构 + 本地运行步骤
├── AGENTS.md                           # 命名约定 + 目录约定 + 代码风格
├── wangyuzhi_prompt.md                 # 提示词记录（≥ 10 条）
├── start.bat                           # 一键启动脚本
├── 指导书.md                           # 实验指导书参考（本地使用，不提交）
│
├── backend\                            # 后端（Node.js + Express + MySQL）
│   ├── app.js                          # Express 入口（端口 9308）
│   ├── package.json                    # 依赖：express cors dotenv mysql2 bcryptjs jsonwebtoken
│   ├── .env                            # 数据库凭据 + 硅基流动 API Key（.gitignore 排除）
│   ├── .gitignore
│   ├── wang_interface.md               # 接口文档（追加写入）
│   ├── wang_database.md                # 数据库文档（追加写入，可重建）
│   │
│   ├── config\
│   │   └── wang_db.js                  # MySQL 连接池
│   │
│   ├── controllers\
│   │   ├── wang_health_controller.js
│   │   ├── wang_database_controller.js
│   │   ├── wang_user_controller.js          # 登录/注册
│   │   ├── wang_note_controller.js          # 前台笔记
│   │   ├── wang_category_controller.js      # 前台分类
│   │   ├── wang_ai_controller.js            # AI 摘要
│   │   └── admin\
│   │       ├── wang_admin_note_controller.js
│   │       ├── wang_admin_category_controller.js
│   │       ├── wang_admin_user_controller.js
│   │       └── wang_admin_stat_controller.js
│   │
│   ├── routes\
│   │   └── wang_api_route.js                # 路由汇总
│   │
│   ├── middleware\
│   │   ├── wang_auth.js                     # JWT 鉴权中间件
│   │   └── wang_admin.js                    # 管理员权限中间件
│   │
│   └── utils\
│       ├── wang_response.js                 # 统一响应 {code, msg, data}
│       ├── wang_jwt.js                      # JWT 生成/校验
│       └── wang_bcrypt.js                   # bcryptjs 包装
│
└── frontend\                           # 前端（原生 HTML/CSS/ES6+）
    ├── index.html                      # 社区首页（也放在这里做双重入口）
    ├── discover.html                   # 发现页
    ├── note-detail.html                # 笔记详情
    ├── search.html                     # 搜索结果
    ├── login.html                      # 登录
    ├── register.html                   # 注册
    ├── profile.html                    # 个人中心
    ├── admin.html                      # 后台管理
    ├── admin-login.html                # 后台登录
    │
    ├── css\
    │   ├── wang_common.css             # 全局样式 + CSS 变量（设计 Token）
    │   ├── wang_index.css              # 首页样式
    │   ├── wang_discover.css           # 发现页
    │   ├── wang_detail.css             # 详情页
    │   ├── wang_search.css             # 搜索页
    │   ├── wang_auth.css               # 登录/注册
    │   ├── wang_profile.css            # 个人中心
    │   ├── wang_admin.css              # 后台管理
    │   ├── wang_database.css           # 数据库测试（保留原页面）
    │   └── wang_iconfont.css           # iconfont 图标
    │
    ├── js\
    │   ├── wang_common.js              # 公共工具（fetch 封装 + token 拦截 + 401 处理）
    │   ├── wang_canvas_bg.js           # Canvas 背景粒子（保留/增强）
    │   ├── wang_index.js               # 首页逻辑（瀑布流 + Tab + 无限加载）
    │   ├── wang_discover.js
    │   ├── wang_detail.js              # 详情页（轮播 + AI 摘要 + 点赞收藏）
    │   ├── wang_search.js              # 搜索（历史记录 + 过滤）
    │   ├── wang_auth.js                # 登录/注册（校验 + 验证码）
    │   ├── wang_profile.js
    │   ├── wang_admin.js               # 后台管理 CRUD
    │   └── wang_database.js
    │
    ├── fonts\
    │   ├── iconfont.ttf
    │   ├── iconfont.json
    │   └── iconfont.css                # 也可以放在 css/ 下（二选一，保持一致）
    │
    ├── images\
    │   ├── avatar_default.jpg
    │   ├── banner_lifestyle.jpg
    │   ├── notes\                      # 笔记封面（8 张以上）
    │   │   ├── note_beauty_01.jpg
    │   │   ├── note_coffee_01.jpg
    │   │   ├── note_dessert_01.jpg
    │   │   ├── note_fashion_01.jpg
    │   │   ├── note_food_01.jpg
    │   │   ├── note_home_01.jpg
    │   │   ├── note_outfit_01.jpg
    │   │   ├── note_travel_01.jpg
    │   │   └── ...
    │   └── ...
    │
    └── libs\                           # 本地下载的允许使用库
        ├── echarts.min.js
        └── animate.min.css
```

**硬性约束：**
- 首页必须是 `index.html`（根目录），扣分项：首页非 index 扣 1 分
- 全部英文命名（汉字文件名/目录名扣 1 分）
- `backend/.env` 和 `node_modules/` 必须 `.gitignore`

---

## 附录 3：wang_ 完整命名矩阵

| 类别 | 前缀规则 | 示例 |
|------|---------|------|
| CSS 类名 | `wang_` | `wang_card`, `wang_btn_primary`, `wang_tab_active`, `wang_waterfall` |
| CSS ID | `wang_` | `wangCanvas`, `wangNavGrid`, `wangDetailCarousel` |
| CSS 变量 | `--wang-` | `--wang-red`, `--wang-bg`, `--wang-radius-lg`, `--wang-spacing-md` |
| JS 全局变量 | `wang_` | `wangApiBase`, `wangCurrentUser` |
| JS 函数 | `wang_` | `wangFetchList()`, `wangRenderNote()`, `wangCheckLogin()`, `wangShowToast()` |
| JS 类 | `Wang` 大驼峰 | `WangAuth`, `WangCarousel`, `WangWaterfall` |
| SQL 表名 | `wang_` | `wang_note`, `wang_category`, `wang_user` |
| SQL 字段 | `wang_` 或 snake_case | `wang_id`, `wang_title`, `wang_password_hash`, `wang_create_time`（也可 `id`, `title`，保持一致即可，推荐 `wang_` 开头） |
| 接口路径 | `/api/wang_` 或 `/api/{domain}/` | `/api/note/list`, `/api/admin/note/add`（路径中不含 `wang_`，控制器文件含） |
| npm 包名 | 不限 | `wang-backend`（已设置） |

**文件头注释模板：**
```
/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：{本文件功能描述}
 */
```

---

## 附录 4：设计 Token 清单（CSS 变量）

```css
:root {
  /* 品牌色（小红书 iOS 2024 精确值） */
  --wang-red: #FF2442;          /* 唯一饱和色：Tab/点赞/主按钮 */
  --wang-red-hover: #E51F3B;
  
  /* 背景色 */
  --wang-bg: #FFF9F7;           /* 奶油白底色 */
  --wang-bg-card: #FFFFFF;      /* 卡片纯白 */
  --wang-bg-gray: #F5F5F7;      /* 灰色分割区 */
  --wang-bg-modal: rgba(0,0,0,0.5); /* 弹窗遮罩 */
  
  /* 文字颜色 */
  --wang-text-primary: #1A1A1A; /* 标题/主文字 */
  --wang-text-secondary: #666666; /* 副标题 */
  --wang-text-muted: #999999;   /* 辅助信息 */
  --wang-text-inverse: #FFFFFF; /* 反白文字 */
  
  /* 圆角 */
  --wang-radius-sm: 8px;
  --wang-radius-md: 12px;
  --wang-radius-lg: 16px;
  --wang-radius-pill: 24px;
  --wang-radius-full: 9999px;
  
  /* 间距 scale（4px 基准） */
  --wang-space-xs: 4px;
  --wang-space-sm: 8px;
  --wang-space-md: 12px;
  --wang-space-lg: 16px;
  --wang-space-xl: 24px;
  --wang-space-2xl: 32px;
  
  /* 字体层级（移动端） */
  --wang-font-xs: 11px;   /* 标签、辅助信息 */
  --wang-font-sm: 13px;   /* 副标题、作者名 */
  --wang-font-md: 15px;   /* 正文、按钮 */
  --wang-font-lg: 17px;   /* 卡片标题 */
  --wang-font-xl: 20px;   /* 页面标题 */
  
  /* 阴影 */
  --wang-shadow-sm: 0 1px 2px rgba(0,0,0,0.06);
  --wang-shadow-md: 0 2px 8px rgba(0,0,0,0.08);
  --wang-shadow-lg: 0 4px 16px rgba(0,0,0,0.12);
  
  /* 过渡 */
  --wang-transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  --wang-transition-fast: 0.15s ease-out;
  
  /* 设备尺寸 */
  --wang-mobile-max: 480px;     /* 移动端最大宽度 */
  --wang-header-height: 44px;
  --wang-tabbar-height: 56px;
}
```

---

## 附录 5：iconfont 图标清单（≥ 3 处要求 → 精确 6 处）

| # | 图标名称 | iconfont 类名 | 使用页面 | UI 元素 |
|---|---------|--------------|---------|---------|
| 1 | 首页 | `.wang_icon_home` | index.html / discover.html | 底部 Tab "首页" |
| 2 | 发现/搜索 | `.wang_icon_discover` 或复用 `.wang_icon_search` | 首页搜索栏 / 发现页底部 Tab | 搜索图标 |
| 3 | 心形点赞 | `.wang_icon_like` 或 `.wang_icon_heart` | 首页瀑布流 / 详情页操作栏 | 点赞按钮（空心→实心 红色） |
| 4 | 星形收藏 | `.wang_icon_fav` 或 `.wang_icon_star` | 详情页操作栏 | 收藏按钮 |
| 5 | 消息 | `.wang_icon_message` | 底部 Tab | "消息" Tab |
| 6 | 我的/用户 | `.wang_icon_user` | 底部 Tab / 个人中心 | "我" Tab / 头像占位 |

**额外图标（如需要）**：
- `.wang_icon_back` 返回箭头
- `.wang_icon_comment` 评论
- `.wang_icon_close` 关闭

---

## 附录 6：JavaScript 效果矩阵（≥ 6 个）

| # | 效果 | 类型 | 页面 | 触发方式 | 关键技术 | 代码位置 | 覆盖类型 |
|---|------|------|------|---------|---------|---------|---------|
| 1 | 多图轮播 | JS | note-detail.html | 自动播放 3s + 点击指示点 + 左右箭头 + 触摸滑动 | setInterval + CSS transform + touch 事件 | `frontend/js/wang_detail.js` | DOM 操作 + 事件绑定 |
| 2 | Tab 选项卡 | JS | index.html / discover.html | 点击分类标签 | addEventListener('click') + classList | `wang_index.js` / `wang_discover.js` | 事件绑定 |
| 3 | 滚动无限加载 | JS | index.html | 滚动到底部距 100px | scroll 事件 + IntersectionObserver | `wang_index.js` | scroll 事件 |
| 4 | 本地存储 | JS | 全站（登录/搜索/收藏） | 登录成功写 token、搜索输入写历史、点击收藏写列表 | localStorage.setItem/getItem | `wang_common.js` | Storage API |
| 5 | 表单校验 | JS | login.html / register.html | submit 事件 | 正则 test() + setCustomValidity 自定义错误信息 | `wang_auth.js` | submit 事件 + 正则 |
| 6 | 搜索过滤 | JS | search.html | 输入框 input 事件 + 回车 | fetch /api/note/search?kw= + filter() | `wang_search.js` | input 事件 + AJAX |

**覆盖类型（6 种）**：DOM 操作 / 事件绑定 / scroll 事件 / Storage API / submit 事件+正则 / input 事件+AJAX → 满足"至少覆盖 3 种"要求

---

## 附录 7：动画设计矩阵（≥ 3 处，覆盖全部 3 种类型）

| # | 类型 | 动画名 | CSS 属性 | 时长 | 缓动 | 触发时机 | 页面 |
|---|------|-------|---------|------|------|---------|------|
| 1 | **transition** | 卡片缩放反馈 | transform: scale(0.98) | 0.15s | ease-out | 点击笔记卡片 | index.html / discover.html |
| 2 | **transition** | 点赞变色 | color: var(--wang-red) | 0.2s | ease | 点击点赞图标 | note-detail.html |
| 3 | **transition** | Tab 指示器滑动 | left: Xpx | 0.3s | cubic-bezier(0.4,0,0.2,1) | 点击分类 Tab | index.html |
| 4 | **animation** | 瀑布流入场淡入 | @keyframes wangFadeInUp | 0.4s | ease-out | 页面加载，每卡片延迟 0.05s | index.html |
| 5 | **animation** | 点赞心形弹跳 | @keyframes wangHeartBeat | 0.3s | ease-out | 点赞成功 | note-detail.html |
| 6 | **canvas** | 首页背景粒子 | canvas requestAnimationFrame | 持续 | — | 页面加载 | index.html |

**类型覆盖验证**：transition 3 处 + animation 2 处 + canvas 1 处 = **覆盖全部 3 种类型**（远超"至少 2 种"要求）

**入场动画 keyframes 示例**：
```css
@keyframes wangFadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
```

---

## 附录 8：完整接口清单（13 个接口）

**统一响应格式**：
```json
{ "code": 0, "msg": "提示信息", "data": {} }
```
code = 0 成功，非 0 失败；401 = 未登录。

### 前台接口（6 个）

| 路径 | 方法 | 说明 | 请求参数 | 响应 JSON 示例 |
|------|------|------|---------|---------------|
| `/api/note/list` | GET | 分页列表 | `page=1&size=10&category_id=&keyword=` | `{"code":0,"msg":"ok","data":{"total":24,"list":[{"id":1,"title":"夏日穿搭指南","cover_image":"/images/notes/note_outfit_01.jpg","author_nickname":"小美","author_avatar":"/images/avatar_default.jpg","likes":128}]}}` |
| `/api/note/detail` | GET | 笔记详情 | `id=3` | `{"code":0,"msg":"ok","data":{"id":3,"title":"一杯手冲咖啡的故事","content":"清晨...（正文全文）","cover_image":"...","images_json":"[\"/images/note_coffee_01.jpg\",\"...\"]","category_id":2,"category_name":"美食","author_id":1,"author_nickname":"咖啡爱好者","author_avatar":"...","author_bio":"咖啡是生活","likes":128,"favorites":45,"views":234,"create_time":"2024-06-15 10:30:00"}}` |
| `/api/note/search` | GET | 关键词搜索 | `kw=咖啡&page=1&size=10` | 同 list 格式，total 为搜索结果总数 |
| `/api/category/list` | GET | 分类列表 | 无 | `{"code":0,"msg":"ok","data":[{"id":1,"name":"美妆","icon":".wang_icon_beauty"},{"id":2,"name":"穿搭",...}]}` |
| `/api/user/register` | POST | 注册 | `{"username":"test","password":"123456","email":"a@b.com","verify_code":"abcd"}` | `{"code":0,"msg":"注册成功","data":{"user_id":5}}` 或 `{"code":1001,"msg":"用户名已存在"}` |
| `/api/user/login` | POST | 登录 | `{"username":"test","password":"123456","verify_code":"abcd"}` | `{"code":0,"msg":"登录成功","data":{"token":"eyJhbGciOi...","user":{"id":5,"nickname":"test","avatar":"..."}}}` |

### AI 接口（1 个）

| 路径 | 方法 | 说明 | 请求参数 | 响应 JSON 示例 |
|------|------|------|---------|---------------|
| `/api/ai/summarize` | POST | AI 笔记摘要 | `{"note_id":3}` 或直接 `{"content":"笔记正文..."}` | `{"code":0,"msg":"ok","data":{"summary":"这是一篇关于手冲咖啡的生活记录，作者分享了清晨在家制作一杯手冲的仪式感..."}}` |

**硅基流动中转逻辑**：
1. 后端 `wang_ai_controller.js` 读取 `backend/.env` 中 `SILICONFLOW_API_KEY`
2. 请求 `POST https://api.siliconflow.cn/v1/chat/completions`
3. `model: "deepseek-ai/DeepSeek-V4-Flash"`
4. system prompt: `"你是小红书内容摘要助手。请根据用户提供的笔记正文，生成 120 字以内的中文摘要，保留核心亮点和风格。只输出摘要文本本身，不要加任何前缀后缀。"`
5. user content: 笔记正文（截断至 4000 字符）
6. 兜底：API 失败时返回 `"AI 摘要暂时不可用，请稍后再试。"`，不报错

### 后台接口（6 个）

| 路径 | 方法 | 说明 | 请求参数 | 鉴权 |
|------|------|------|---------|------|
| `/api/admin/note/list` | GET | 笔记管理列表 | `page=1&size=10&keyword=` | ✅ |
| `/api/admin/note/add` | POST | 新增笔记 | JSON body | ✅ |
| `/api/admin/note/:id` | PUT | 编辑笔记 | JSON body | ✅ |
| `/api/admin/note/:id` | DELETE | 删除笔记 | 路径参数 | ✅ |
| `/api/admin/category/*` | 同上 | 分类 CRUD | 同上 | ✅ |
| `/api/admin/user/*` | 同上 | 用户 CRUD | 同上 | ✅ |
| `/api/admin/stat/overview` | GET | 仪表盘统计 | 无 | ✅ |

**stat/overview 响应**：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "category_stats": [
      {"name": "美妆", "count": 8},
      {"name": "穿搭", "count": 6},
      {"name": "美食", "count": 5},
      {"name": "旅行", "count": 3}
    ],
    "recent_7_days": [
      {"date": "2024-06-09", "count": 1},
      {"date": "2024-06-10", "count": 2},
      {"date": "2024-06-11", "count": 0},
      {"date": "2024-06-12", "count": 3},
      {"date": "2024-06-13", "count": 1},
      {"date": "2024-06-14", "count": 2},
      {"date": "2024-06-15", "count": 4}
    ]
  }
}
```

---

## 附录 9：数据库精确字段定义

### 表 1：wang_category（分类表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 分类 ID |
| name | VARCHAR(50) | NOT NULL UNIQUE | 分类名（美妆/穿搭/美食/旅行/家居/数码/宠物/游戏） |
| icon | VARCHAR(100) | | iconfont 类名，如 `.wang_icon_beauty` |
| sort | INT | DEFAULT 0 | 排序权重 |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 创建时间 |

**8 条测试数据**：
```sql
INSERT INTO wang_category (name, icon, sort) VALUES
('美妆', '.wang_icon_beauty', 1),
('穿搭', '.wang_icon_outfit', 2),
('美食', '.wang_icon_food', 3),
('旅行', '.wang_icon_travel', 4),
('家居', '.wang_icon_home', 5),
('数码', '.wang_icon_tech', 6),
('宠物', '.wang_icon_pet', 7),
('游戏', '.wang_icon_game', 8);
```

### 表 2：wang_user（用户表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 用户 ID |
| username | VARCHAR(50) | NOT NULL UNIQUE | 用户名（唯一） |
| password_hash | VARCHAR(100) | NOT NULL | bcryptjs 加密后的哈希 |
| nickname | VARCHAR(50) | NOT NULL | 昵称 |
| avatar | VARCHAR(255) | DEFAULT '/images/avatar_default.jpg' | 头像路径 |
| email | VARCHAR(100) | UNIQUE | 邮箱 |
| bio | VARCHAR(200) | | 个人简介 |
| is_admin | TINYINT | DEFAULT 0 | 是否管理员（0=普通，1=管理） |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 注册时间 |

**8 条测试数据**（密码统一 `123456`，bcryptjs 加密后存 hash）：
```sql
-- 管理员（密码 123456）
INSERT INTO wang_user (username, password_hash, nickname, is_admin) VALUES
('admin', '$2b$10$...bcrypt哈希...', '超级管理员', 1);
-- 普通用户 × 7（密码 123456）
INSERT INTO wang_user (username, password_hash, nickname) VALUES
('xiaomei', '$2b$10$...', '小美'),
('coffee_lover', '$2b$10$...', '咖啡爱好者'),
('dessert_queen', '$2b$10$...', '甜品女王'),
('fashionista', '$2b$10$...', '时尚达人'),
('traveler_zhou', '$2b$10$...', '周游列国'),
('home_maker', '$2b$10$...', '家居达人'),
('foodie_lin', '$2b$10$...', '吃货小林');
```

### 表 3：wang_note（笔记表）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INT | PRIMARY KEY AUTO_INCREMENT | 笔记 ID |
| title | VARCHAR(100) | NOT NULL | 笔记标题 |
| content | TEXT | NOT NULL | 笔记正文 |
| cover_image | VARCHAR(255) | NOT NULL | 封面图路径 |
| images_json | TEXT | | 多图路径 JSON 数组，如 `["/images/a.jpg","/images/b.jpg"]` |
| category_id | INT | NOT NULL FOREIGN KEY → wang_category.id | 分类外键 |
| author_id | INT | NOT NULL FOREIGN KEY → wang_user.id | 作者外键 |
| likes | INT | DEFAULT 0 | 点赞数 |
| favorites | INT | DEFAULT 0 | 收藏数 |
| views | INT | DEFAULT 0 | 浏览数 |
| create_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | 发布时间 |
| update_time | DATETIME | ON UPDATE CURRENT_TIMESTAMP | 更新时间 |

**8 条测试数据**（覆盖 8 个分类，每个分类 1 条，用真实小红书风格内容）：
```sql
INSERT INTO wang_note (title, content, cover_image, images_json, category_id, author_id, likes, favorites, views) VALUES
('夏日穿搭指南｜一件白衬衫的 10 种穿法', '姐妹们！夏天白衬衫真的是万能单品！今天给大家分享 10 种不重样的穿法，从通勤到约会都能hold住～\n\n1. 经典叠穿：白衬衫+高腰裙，塞一半进裙腰，腰带点睛\n2. 下衣失踪：oversize白衬衫+短裤，配小白鞋\n3. 复古法式：解开最上面两颗扣，露锁骨，配草帽\n4. 运动风：白衬衫+运动bra+legging\n...（正文 ≥ 200 字）', '/images/notes/note_outfit_01.jpg', '["/images/notes/note_outfit_01.jpg"]', 2, 2, 328, 156, 2045),
('一杯手冲咖啡的故事', '清晨六点半，阳光刚好斜照进厨房。我用水壶慢慢绕圈注水，看着咖啡粉在热水中膨胀成一个好看的"粉床"...（正文 ≥ 200 字）', '/images/notes/note_coffee_01.jpg', '["/images/notes/note_coffee_01.jpg"]', 3, 3, 128, 45, 234),
('5 分钟草莓奶冻配方', '只需要 3 种材料：草莓 200g、牛奶 250ml、吉利丁片 10g。步骤超级简单...（正文 ≥ 200 字）', '/images/notes/note_dessert_01.jpg', '["/images/notes/note_dessert_01.jpg"]', 3, 4, 512, 320, 1024),
('平价好物｜百元以内的美妆神器', '贫民窟女孩集合！这 5 件均价 50 元的美妆好物，性价比高到离谱...（正文 ≥ 200 字）', '/images/notes/note_beauty_01.jpg', '["/images/notes/note_beauty_01.jpg"]', 1, 5, 892, 610, 3056),
('周末在家复刻海底捞番茄锅', '成本 30 元 vs 海底捞 200 元，味道居然差不多！分享详细步骤...（正文 ≥ 200 字）', '/images/notes/note_food_01.jpg', '["/images/notes/note_food_01.jpg"]', 3, 8, 256, 180, 1280),
('我的出租屋改造｜从脏乱差到温馨小窝', '3000 元预算改造 20㎡ 出租屋，效果惊呆室友！附购物清单...（正文 ≥ 200 字）', '/images/notes/note_home_01.jpg', '["/images/notes/note_home_01.jpg"]', 5, 7, 1024, 890, 5120),
('巴厘岛 7 天 5 晚｜人均 5k 攻略', '机票 + 酒店 + 餐饮 + 交通，全攻略来了！附拍照机位...（正文 ≥ 200 字）', '/images/notes/note_travel_01.jpg', '["/images/notes/note_travel_01.jpg"]', 4, 6, 768, 456, 2048),
('秋冬必喝 8 款热饮配方合集', '从奶茶到果茶，在家就能做！附详细比例...（正文 ≥ 200 字）', '/images/notes/note_coffee_01.jpg', '["/images/notes/note_coffee_01.jpg"]', 3, 3, 448, 260, 1536);
```

---

## 附录 10：提示词记录模板（wangyuzhi_prompt.md）

```markdown
## 提示词 #1 — {任务名称}
- **时间**：2026-12-03 15:30
- **大模型**：DeepSeek-V4.1-Flash
- **提示词全文**：
  > （粘贴完整提示词）
- **产出**：创建了 backend/controllers/wang_user_controller.js，实现了登录接口
- **修改**：发现 token 过期逻辑需要补充，在 wang_auth.js 中增加 401 统一拦截
```

**要求**：≥ 10 条，边开发边追加，禁止一次性补齐。

---

## 附录 11：Git 提交策略（Conventional Commits）

**远程仓库**：
- `origin` → `https://github.com/wyz256/24001010308-wyz.git`（GitHub 备份）
- `gitee` → `https://gitee.com/wang-yuzhi1/advanced-web-design-level-3.git`（主仓库）

**建议 9 次分阶段提交**：

| # | 阶段 | commit message | 内容 |
|---|------|---------------|------|
| 1 | 环境 | `chore: 安装 bcryptjs/jsonwebtoken，下载 ECharts/animate.css` | 依赖 |
| 2 | 数据库 | `feat: 创建3张表（wang_category/wang_user/wang_note），插入各8条测试数据` | DDL |
| 3 | 后端骨架 | `feat: 新建鉴权中间件、工具模块、扩展路由注册` | 骨架 |
| 4 | 后端接口 | `feat: 实现用户认证+笔记+分类+AI摘要+后台管理共13个接口` | 核心接口 |
| 5 | 前端公共 | `feat: 设计Token清单，创建wang_common.css全局样式+index.html入口` | 样式 |
| 6 | 前台页面1 | `feat: 实现首页（瀑布流+Tab）+发现页+搜索页` | 页面 A |
| 7 | 前台页面2 | `feat: 实现笔记详情页（多图轮播+AI摘要）+登录注册+个人中心` | 页面 B |
| 8 | 后台 | `feat: 实现后台管理3实体CRUD+仪表盘ECharts+鉴权拦截` | 后台 |
| 9 | 完善 | `docs: 更新README、agents.md，补充提示词/接口/数据库记录` | 记录 |

**.gitignore 关键项**：
```
node_modules/
backend/.env
*.log
.DS_Store
指导书.md
*.zip
```

---

## 附录 12：防扣分清单（指导书附录 A 常见错误 + 补充）

| # | 错误 | 后果 | 预防 |
|---|------|------|------|
| 1 | 提交 node_modules | 按目录规范扣分 | .gitignore 加 node_modules/ |
| 2 | 使用 CDN / Vue / jQuery | 违规，扣 2 分 | 所有资源本地 |
| 3 | 详情页未用 URL 传参 | AC-7 扣 1 分 | URLSearchParams + ?id=N |
| 4 | 图表数据写死 | AC-13 扣 2 分 | 必须来自 stat/overview 接口 |
| 5 | 未登录可进后台 | AC-12 扣 1 分 | 清除 token 后自测 |
| 6 | 汉字文件名/目录名 | AC-2 扣 1 分 | 全英文命名 |
| 7 | 缺 agents.md | AC-3 扣 3 分 | 已有，持续遵守 |
| 8 | 提示词 < 10 条 | AC-15 扣分 | 边开发边追加 |
| 9 | 一次性 push | AC-17 扣 2 分 | 9 次分阶段提交 |
| 10 | 首页非 index.html | AC-2 扣 1 分 | 根目录 index.html |
| 11 | 缺 viewport 或错误 | AC-1 扣 1 分 | 统一模板 `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />` |
| 12 | 缺 README 或缺运行步骤 | AC-2 扣 1 分 | README 三项必含 |
| 13 | 密码未加密 | AC-11 扣 1 分 | bcryptjs + salt |
| 14 | 用带文字截图当图片 | AC-6 扣分 | 文字一律 HTML+CSS |
| 15 | 文件头注释缺姓名/学号/时间 | AC-3 扣 1 分 | 每个文件头部加注释块 |

---

## Open Questions
- [ ] MySQL 本地服务已启动？backend/.env 凭据可用？（开发前第一步验证）
- [ ] iconfont.json 已有多少图标？如不够需要先去 iconfont.cn 下载补充
- [ ] ECharts 是否需要本地下载到 frontend/libs/echarts.min.js？
- [ ] animate.css 是否需要本地下载到 frontend/libs/animate.min.css？
- [ ] 笔记封面图片 8 张以上，现有 images/ 下有 8 张，需要搬到 images/notes/ 子目录

---

## 验收标准（AC）

### AC-1: 网站总体设计（评分项 1）
- **Type**: `rubric`
- **Dimension**: 页面数量 + 结构完整性 + viewport
- **Scale**: 1-5
- **Anchors**: 1 = 页面 < 6；3 = 6 页（首页/列表/详情/登录/注册/个人）；5 = 8+ 页 + 每页完整 页头/主体/页脚 + viewport 正确
- **Pass Threshold**: >= 4
- **Evidence**: 浏览器打开各页面截图 + F12 Elements 面板检查 viewport

### AC-2: 网站目录结构（评分项 2）
- **Type**: `rubric`
- **Dimension**: 前后端分离 + 资源分类 + README
- **Scale**: 1-5
- **Anchors**: 1 = 混放；3 = 分离但资源未全分类；5 = 完全符合附录 2 目录树 + README 含概况/架构/运行步骤
- **Pass Threshold**: >= 4
- **Evidence**: tree 命令 + Read README.md

### AC-3: 项目规范与命名（评分项 3）
- **Type**: `rubric`
- **Dimension**: wang_ 命名 + agents.md + 文件头注释
- **Scale**: 1-5
- **Anchors**: 1 = 缺 agents.md 或命名随意；3 = agents.md 存在部分 wang_；5 = agents.md 完整 + 所有类名/变量/表名/字段 wang_ 开头 + 所有文件头注释含姓名/学号/时间
- **Pass Threshold**: >= 4
- **Evidence**: Grep 抽查 + Read agents.md + 文件头注释检查

### AC-4 ~ AC-20：与上版相同，已在附录 0 覆盖度表中对齐

（AC-4 到 AC-20 内容与上版 spec 相同，已完整覆盖评分标准，此处省略以节省篇幅。完整 AC 列表可在 tasks.md 的 Test Requirements 中看到每项对应）
