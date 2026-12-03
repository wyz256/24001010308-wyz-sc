# 手机端小红书模仿与制作 - 实施计划（v2 升级版）

- **姓名**：王宇智 | **学号**：24001010308 | **时间**：2026-12-03 | **大模型**：DeepSeek-V4.1-Flash
- **Spec ID**：xiaohongshu-mobile-mockup v2
- **Tasks 状态**：待审批（审批前不执行开发）
- **任务阶段**：9 个阶段（对应 9 次 Git commit），预计 12 天
- **上版审计分**：3.0/5 → **升级后目标 4.5/5**

---

## 阶段 1：环境准备 + 依赖安装（对应 commit 1）

### Task 1.1: 验证环境并安装后端依赖
- **Status**: `pending`
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 验证 MySQL 本地服务：`mysql -u root -p -e "SELECT 1"` 确认可用
  - 读取 backend/.env 确认 4 个 DB_ 变量 + 新增 SILICONFLOW_API_KEY
  - 安装 bcryptjs / jsonwebtoken：`cnpm i bcryptjs jsonwebtoken --save`（失败则 `npm i`）
  - 验证 express@5 + mysql2@3 + cors + dotenv 已安装（已有）
- **Acceptance Criteria Addressed**: AC-10, AC-11
- **Test Requirements**:
  - `rule` TR-1.1: `mysql2` 连接测试返回 OK（运行 backend/config/wang_db.js 中 ping 逻辑）
  - `rule` TR-1.2: `node_modules/bcryptjs` 和 `node_modules/jsonwebtoken` 存在
  - `rule` TR-1.3: `backend/.env` 含 DB_USER + DB_PASSWORD + DB_HOST + DB_NAME + SILICONFLOW_API_KEY

### Task 1.2: 下载允许的前端资源到本地
- **Status**: `pending`
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 下载 ECharts 5.x 压缩版 → `frontend/libs/echarts.min.js`
  - 下载 animate.css 最新版 → `frontend/libs/animate.min.css`
  - 确认 iconfont 字体存在（已有 frontend/fonts/）
  - 把 `frontend/images/` 下的 8 张笔记图搬到 `frontend/images/notes/` 子目录
- **Acceptance Criteria Addressed**: AC-6
- **Test Requirements**:
  - `rule` TR-1.4: `frontend/libs/echarts.min.js` 和 `frontend/libs/animate.min.css` 文件存在
  - `rule` TR-1.5: Grep 搜索 `https?://` 在 frontend/ 下返回 0 条 CDN 结果（本地图片链接除外）
  - `rule` TR-1.6: `frontend/images/notes/` 下 ≥ 8 张 .jpg 图片

### Task 1.3: 创建 utils/middleware 目录结构
- **Status**: `pending`
- **Priority**: high
- **Depends On**: None
- **Description**:
  - 创建 backend/utils/ + backend/middleware/ + backend/controllers/admin/ 目录
  - 在 backend/package.json 写入所有新增依赖
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `rule` TR-1.7: 3 个新目录存在，LS 可见

---

## 阶段 2：数据库建表 + 测试数据（对应 commit 2）

### Task 2.1: 创建 3 张表（精确字段见 spec 附录 9）
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1.1
- **Description**:
  - 执行 DDL：wang_category（5 字段） / wang_user（9 字段） / wang_note（12 字段）
  - 每张表插入 **精确 8 条有真实业务意义的测试数据**（spec 附录 9）
  - 密码统一 `123456`，用 bcryptjs 加密（salt 10）
  - 写入 backend/wang_database.md（可重建数据库的完整 SQL）
- **Acceptance Criteria Addressed**: AC-10, AC-15
- **Test Requirements**:
  - `rule` TR-2.1: `mysql -e "USE wang_db; SELECT COUNT(*) AS cnt FROM wang_note;"` 返回 cnt ≥ 8（三张表都检查）
  - `rule` TR-2.2: wang_user 表 password_hash 字段全部为 bcryptjs 格式（$2b$10$ 开头，60 位）
  - `rule` TR-2.3: backend/wang_database.md 包含 3 条 CREATE TABLE + 3 组 INSERT，可直接 `mysql < wang_database.md` 重建

---

## 阶段 3：后端骨架 + 鉴权（对应 commit 3）

### Task 3.1: 新建 utils 工具模块
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1.1, Task 1.3
- **Description**:
  - backend/utils/wang_response.js：统一响应 `{code, msg, data}`，成功/失败/401 三个快捷方法
  - backend/utils/wang_jwt.js：`wangJwt.sign(payload)` + `wangJwt.verify(token, secret)`，secret 从 .env 读
  - backend/utils/wang_bcrypt.js：`wangBcrypt.hash(password)` + `wangBcrypt.compare(password, hash)`
- **Acceptance Criteria Addressed**: AC-11
- **Test Requirements**:
  - `rule` TR-3.1: 每个文件头含标准注释块
  - `rule` TR-3.2: `node -e "const w = require('./utils/wang_jwt'); const t = w.sign({id:1}); console.log(w.verify(t));"` 能正确 sign + verify

### Task 3.2: 新建鉴权中间件
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3.1
- **Description**:
  - backend/middleware/wang_auth.js：检查请求头 `Authorization: Bearer <token>`，无效返回 401
  - backend/middleware/wang_admin.js：检查 `req.wangUser.is_admin === 1`
- **Acceptance Criteria Addressed**: AC-12
- **Test Requirements**:
  - `rule` TR-3.3: `curl -H "Authorization: Bearer invalid" http://localhost:9308/api/admin/note/list` 返回 `{"code":401,...}`

### Task 3.3: 扩展 routes/wang_api_route.js
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3.1
- **Description**:
  - 挂载用户、笔记、分类、AI、后台 5 组路由（先用占位 controller，后续阶段逐个实现）
  - 后台路由组使用 `wang_auth` + `wang_admin` 双重中间件
- **Acceptance Criteria Addressed**: AC-10
- **Test Requirements**:
  - `rule` TR-3.4: 启动后端后 `curl http://localhost:9308/api/health` 返回 code:0；`curl http://localhost:9308/api/note/list?page=1` 返回空列表（控制器占位）

---

## 阶段 4：全部后端接口实现（对应 commit 4）

### Task 4.1: 用户认证接口
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3.3, Task 2.1
- **Description**:
  - POST /api/user/register（校验用户名唯一 + bcryptjs 加密 + 存库）
  - POST /api/user/login（验证密码 + 生成 JWT + 返回 token）
  - GET /api/user/captcha（canvas 本地生成 4 位随机数，存内存 Map + base64 返回）
  - 记录到 backend/wang_interface.md
- **Acceptance Criteria Addressed**: AC-11, AC-15
- **Test Requirements**:
  - `rule` TR-4.1: Apifox POST register 创建新用户成功，数据库多一条记录
  - `rule` TR-4.2: POST login 返回 token（JWT 三部分格式）
  - `rule` TR-4.3: GET /api/user/captcha 返回 base64 图片

### Task 4.2: 前台笔记接口（3 个）
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3.3, Task 2.1
- **Description**:
  - GET /api/note/list?page=&size=&category_id=&keyword=
  - GET /api/note/detail?id=N（返回完整笔记 + 作者完整信息）
  - GET /api/note/search?kw=&page=&size=
  - GET /api/category/list
- **Acceptance Criteria Addressed**: AC-7, AC-10
- **Test Requirements**:
  - `rule` TR-4.4: detail 接口返回的 content 长度明显大于 list 接口的 title 长度（至少 10 倍以上）

### Task 4.3: AI 笔记摘要接口
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3.3, Task 4.2
- **Description**:
  - POST /api/ai/summarize：接收 note_id 或 content，后端调用硅基流动 deepseek-ai/DeepSeek-V4-Flash，返回 ≤ 120 字摘要
  - 失败兜底：返回 "AI 摘要暂时不可用，请稍后再试。"，不报错
  - API Key 仅 backend/.env 中有，前端从不接触
- **Acceptance Criteria Addressed**: AC-14, AC-18
- **Test Requirements**:
  - `rule` TR-4.5: POST /api/ai/summarize 返回 data.summary ≤ 120 字
  - `rule` TR-4.6: Grep 搜索 frontend/ 下的任何文件，不出现 `api.siliconflow.cn` 或 `sk-xftpzp`

### Task 4.4: 后台管理接口（6 个 × 3 实体）
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 3.3, Task 3.2, Task 2.1
- **Description**:
  - 笔记管理：list + add + update + delete
  - 分类管理：list + add + update + delete
  - 用户管理：list + add + update + delete
  - 每个 list 接口支持 keyword 搜索 + page/size 分页
- **Acceptance Criteria Addressed**: AC-12
- **Test Requirements**:
  - `rule` TR-4.7: 清除 token 后访问任意 /api/admin/* 返回 401

### Task 4.5: 仪表盘统计接口
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4.4
- **Description**:
  - GET /api/admin/stat/overview：返回 category_stats（各分类笔记数）+ recent_7_days（近 7 天每日新增）
- **Acceptance Criteria Addressed**: AC-13
- **Test Requirements**:
  - `rule` TR-4.8: 返回的 category_stats 中 count 之和 = wang_note 表总数

---

## 阶段 5: 前端公共样式 + 首页（对应 commit 5）

### Task 5.1: 公共样式系统
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 1.2
- **Description**:
  - frontend/css/wang_common.css：完整的 CSS 变量清单（spec 附录 4 设计 Token）+ 全局 reset + 公共类
  - 每个新页面 HTML 引用 wang_common.css + wang_iconfont.css
  - 统一 viewport meta 模板（spec 附录 1）
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `rule` TR-5.1: wang_common.css 顶部包含 `:root` + `--wang-red: #FF2442` + `--wang-radius-lg: 16px` 等所有设计 Token

### Task 5.2: 首页 index.html — 高精度还原
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 5.1, Task 4.2
- **Description**:
  - 页头：canvas 背景粒子（增强 wang_canvas_bg.js）+ 顶部搜索栏（品牌红边框 focus 态）+ 横向滚动分类 Tab（带滑动指示器）
  - 主体：双列瀑布流（CSS columns + column-count: 2 + column-gap），每张卡片：封面图（圆角 12px）+ 标题（最多 2 行 clamp）+ 作者头像（圆形 32px）+ 昵称 + 空心心形图标 + 点赞数
  - 页脚：固定底部 Tab（首页=红/发现=灰/消息=灰/我=灰），选中态用品牌红图标
  - 交互：点击卡片 URL 跳 `note-detail.html?id=N`；滚动到底部无限加载下一页；入场 fadeInUp 动画（animate.css）
  - 6 个 iconfont 图标（首页/搜索/心形/星形/消息/用户）
- **Acceptance Criteria Addressed**: AC-4, AC-5, AC-7, AC-8, AC-9, AC-6
- **Test Requirements**:
  - `rule` TR-5.2: 浏览器打开首页，Network 面板显示 GET /api/note/list?page=1&size=10，页面渲染 ≥ 8 张卡片
  - `rule` TR-5.3: `url` 点击任意卡片后变为 `note-detail.html?id=N`
  - `rule` TR-5.4: 搜索框聚焦时 border-color 变成 var(--wang-red)
  - `rubric` TR-5.5: 还原度评分；scale 1-5；anchors 1 = 不像小红书；3 = 有瀑布流+品牌红但粗糙；5 = 精确还原（列宽比/圆角/底部Tab/品牌红位置全部对齐小红书 iOS 2024 截图）；threshold >= 4；evidence 截图对比

---

## 阶段 6: 发现页 + 搜索页（对应 commit 6 的一半）

### Task 6.1: 发现页 discover.html
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 5.2
- **Description**:
  - 搜索入口 + 横向分类 Tab（比首页更多分类）+ 热门 Tag 云（点击 Tag 过滤瀑布流）+ 底部固定 Tab
  - JS Tab 切换（事件绑定 + classList），点击分类刷新瀑布流 Network 请求带 category_id
- **Acceptance Criteria Addressed**: AC-1, AC-8
- **Test Requirements**:
  - `rule` TR-6.1: 点击"美妆"Tab，Network 出现 `/api/note/list?page=1&size=10&category_id=1`

### Task 6.2: 搜索结果页 search.html
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 4.2, Task 5.1
- **Description**:
  - 搜索框 + 历史搜索标签（localStorage wang_search_history）+ 热门搜索推荐
  - 回车/搜索图标触发 /api/note/search?kw=xxx
  - 历史搜索清空按钮
- **Acceptance Criteria Addressed**: AC-1, AC-8
- **Test Requirements**:
  - `rule` TR-6.2: 输入"咖啡"回车后，Network 出现 `/api/note/search?kw=咖啡&page=1`
  - `rule` TR-6.3: 搜索历史写入 localStorage，刷新页面仍显示

---

## 阶段 7: 笔记详情页 + 登录/注册 + 个人中心（对应 commit 6 的另一半）

### Task 7.1: 笔记详情页 note-detail.html
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4.2, Task 4.3
- **Description**:
  - URLSearchParams 读取 `?id=N`，GET /api/note/detail?id=N
  - 内容区（比列表多展示 7 项内容 = 满足 AC-7 "内容多于列表"要求）：
    1. **多图轮播**（3s 自动切换 + 点击指示点 + 左右箭头 + transition 0.3s）
    2. **标题**（加粗 17px）
    3. **作者卡**（头像圆形 48px + 昵称 + 简介 bio + 关注按钮）
    4. **正文**（保留换行）
    5. **AI 摘要卡片**（点击"AI 帮我总结" → loading → 展示 ≤ 120 字摘要 → /api/ai/summarize）
    6. **分类标签**（胶囊 pill 样式）
    7. **底部浮动操作栏**（空心心形 → 实心红色 + 数字 +1 + transition 0.2s；星形收藏；评论；分享）
  - 动画：点赞心形 transition 变色 + 心形弹跳 animation + canvas 背景粒子
  - localStorage 存收藏状态
- **Acceptance Criteria Addressed**: AC-7, AC-8, AC-9, AC-14
- **Test Requirements**:
  - `rule` TR-7.1: 地址栏带 ?id=1 能正确加载笔记，Network 可见 detail 接口
  - `rule` TR-7.2: 点击"AI 帮我总结"按钮后，页面展示 AI 摘要；Network 可见 /api/ai/summarize 请求
  - `rule` TR-7.3: 点赞图标从空心变实心红色，数字 +1；刷新后收藏状态保留

### Task 7.2: 登录页 + 注册页
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4.1
- **Description**:
  - 登录页：用户名（3-20 位正则）+ 密码（≥ 6 位正则）+ **canvas 图形验证码**（4 位随机数字，前端用 canvas 本地生成，后端校验）+ 登录按钮 + "去注册"链接
  - 注册页：用户名 + 密码 + 确认密码 + 邮箱 + 图形验证码 + 注册按钮 + "去登录"链接
  - 登录成功后 token + user_info 存 localStorage（key: `wang_token`, `wang_user`），跳转首页
  - 刷新页面仍保持登录态
  - 提交前正则校验，错误文字红色提示
- **Acceptance Criteria Addressed**: AC-11
- **Test Requirements**:
  - `rule` TR-7.4: 登录成功后 F12 Application 面板可见 `wang_token`；刷新后仍存在
  - `rule` TR-7.5: 密码 < 6 位时点击登录，红色错误文字显示
  - `rule` TR-7.6: 登录页和注册页都有 canvas 图形验证码（高阶功能满足）

### Task 7.3: 个人中心 profile.html
- **Status**: `pending`
- **Priority**: medium
- **Depends On**: Task 7.2
- **Description**:
  - 未登录访问 → 自动跳转 login.html
  - 已登录显示：头像圆形 64px + 昵称 + 简介 + 我的收藏（localStorage 读取收藏 id 列表 + 瀑布流）+ 退出登录按钮
  - 退出登录 → 清除 localStorage 所有 wang_ 键
- **Acceptance Criteria Addressed**: AC-11
- **Test Requirements**:
  - `rule` TR-7.7: 清除 localStorage 后访问 profile.html 自动跳转 login.html

---

## 阶段 8: 后台管理 + 仪表盘（对应 commit 7）

### Task 8.1: 后台管理框架
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4.4, Task 4.5
- **Description**:
  - admin-login.html（管理员专用登录）
  - admin.html：左侧菜单（笔记/分类/用户/仪表盘）+ 右侧内容区 Tab 切换
  - 统一 401 拦截：所有后台 fetch 请求检查 response.code === 401，自动跳转 admin-login.html
- **Acceptance Criteria Addressed**: AC-12
- **Test Requirements**:
  - `rule` TR-8.1: 清除 localStorage 后访问 admin.html 自动跳转 admin-login.html

### Task 8.2: 三个实体的管理面板（笔记/分类/用户）
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 8.1
- **Description**:
  - 每个实体面板：搜索输入框 + 新增按钮 + 数据表格 + 分页控件（上一页/当前页/下一页/总页数）
  - 新增/编辑弹窗：div + transition 渐显 + 表单 + 提交按钮
  - 删除确认：`if (confirm('确定删除？'))`
  - CRUD 操作后表格刷新
- **Acceptance Criteria Addressed**: AC-12
- **Test Requirements**:
  - `rule` TR-8.2: 登录管理员后，新增一条笔记 → 表格刷新 → 点击编辑修改标题 → 表格更新 → 点击删除 → 表格消失；3 个实体都验证
  - `rule` TR-8.3: 搜索框输入关键词回车，表格只显示匹配项；分页点击下一页，Network 出现 page=2 请求

### Task 8.3: 仪表盘 ECharts
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 8.1, Task 4.5
- **Description**:
  - 柱状图：ECharts bar chart，X 轴 = 分类名，Y 轴 = count，数据来自 /api/admin/stat/overview → category_stats
  - 折线图：ECharts line chart，X 轴 = 近 7 天日期，Y 轴 = count，数据来自 → recent_7_days
  - **数据必须来自接口**，禁止写死
- **Acceptance Criteria Addressed**: AC-13
- **Test Requirements**:
  - `rule` TR-8.4: 打开仪表盘后，F12 Network 出现 `/api/admin/stat/overview` 请求；柱状图和折线图正常显示；修改后端数据后刷新图表自动更新
  - `rule` TR-8.5: Grep 搜索 `frontend/js/wang_admin.js`，不出现写死的 category_stats 数组

---

## 阶段 9: 记录文件完善 + Git 提交（对应 commit 8 + 9）

### Task 9.1: JavaScript 效果清单（≥ 6 个）
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 5.2, Task 6.1, Task 6.2, Task 7.1, Task 7.2, Task 8.2
- **Description**:
  - 确认并记录 6 个效果到 wangyuzhi_prompt.md：
    1. 多图轮播（note-detail.html）
    2. Tab 选项卡（index.html/discover.html）
    3. 滚动无限加载（index.html）
    4. 本地存储（登录态/搜索历史/收藏）
    5. 表单校验（login/register/admin）
    6. 搜索过滤（search.html）
  - 每个效果追加到 wangyuzhi_prompt.md，标注用途/触发方式/代码文件
- **Acceptance Criteria Addressed**: AC-8, AC-15
- **Test Requirements**:
  - `rule` TR-9.1: wangyuzhi_prompt.md 包含上述 6 个效果记录
  - `rule` TR-9.2: 浏览器打开所有页面，Console `console.error` 数量 = 0

### Task 9.2: 动画清单（≥ 3 处，覆盖全部 3 种类型）
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 5.2, Task 7.1
- **Description**:
  - 确认并记录 ≥ 3 处动画：
    1. transition：卡片点击缩放 0.98 + Tab 指示器滑动 + 点赞变色
    2. animation：瀑布流入场 fadeInUp + 点赞心形弹跳
    3. canvas：首页背景粒子（增强 wang_canvas_bg.js 跟随鼠标 + 文字水印）
  - 每处追加到 wangyuzhi_prompt.md，标注时长/缓动/触发时机
- **Acceptance Criteria Addressed**: AC-9, AC-15
- **Test Requirements**:
  - `rule` TR-9.3: wangyuzhi_prompt.md 包含上述动画记录
  - `rule` TR-9.4: canvas 背景粒子动画可运行，Console 无报错

### Task 9.3: 扩展项 + 创新点
- **Status**: `pending`
- **Priority**: high
- **Depends On**: Task 4.3, Task 9.2, Task 7.2
- **Description**:
  - 确认 4 项扩展（每项 1-2 分，满足 AC-18 要求）：
    1. **AI 笔记摘要**（2 分）：后端中转保护 API Key，prompt 工程化，失败兜底
    2. **Canvas 背景粒子**（1 分）：跟随鼠标的粒子运动 + 文字水印
    3. **Canvas 图形验证码**（1 分）：登录/注册本地生成，后端内存校验
    4. **瀑布流无限加载**（1 分）：IntersectionObserver + 节流
- **Acceptance Criteria Addressed**: AC-18, AC-19
- **Test Requirements**:
  - `rule` TR-9.5: 4 项扩展功能全部可运行并在项目报告中说明

### Task 9.4: 记录文件齐全
- **Status**: `pending`
- **Priority**: high
- **Depends On**: 全部任务
- **Description**:
  - wangyuzhi_prompt.md：≥ 10 条，边开发边追加（8 个阶段产生约 15-20 条）
  - backend/wang_interface.md：每个接口路径 + 方法 + 请求参数 + 响应 JSON 示例 + 时间
  - backend/wang_database.md：3 表 DDL + INSERT 各 8 条
  - README.md：项目概况 + 技术架构 + 本地运行步骤（端口、启动命令、数据库配置）
  - 检查 agents.md 是否完整，需要补全命名约定 + 目录约定 + 代码风格（已有，验证即可）
- **Acceptance Criteria Addressed**: AC-15, AC-3
- **Test Requirements**:
  - `rule` TR-9.6: wangyuzhi_prompt.md ≥ 10 条记录
  - `rule` TR-9.7: 接口文档每个接口有 JSON 响应示例
  - `rule` TR-9.8: README 含三步运行说明

### Task 9.5: Git 提交 + Gitee 推送
- **Status**: `pending`
- **Priority**: high
- **Depends On**: 全部任务（开发过程中逐步 commit）
- **Description**:
  - 开发过程中已按 9 个阶段分 9 次 commit（对应 spec 附录 11）
  - 全部开发完成后，最后 push 到 gitee remote
  - 确认 .gitignore 排除 node_modules/ backend/.env
- **Acceptance Criteria Addressed**: AC-17
- **Test Requirements**:
  - `rule` TR-9.9: `git log --oneline` 显示 ≥ 9 次提交，commit message 含 feat/fix/docs/chore 前缀，非一次性 push
  - `rule` TR-9.10: https://gitee.com/wang-yuzhi1/advanced-web-design-level-3 可 clone

### Task 9.6: 最终对照 20 项评分标准自查
- **Status**: `pending`
- **Priority**: high
- **Depends On**: 全部任务
- **Description**:
  - 逐项对照 spec 附录 0 的 20 项覆盖度表
  - 浏览器全页面截图（首页/发现/详情/搜索/登录/注册/个人/后台管理/仪表盘/CRUD/AI 摘要/401 拦截）
  - F12 Console + Network 截图
  - 打包源码（排除 node_modules/ .env）
- **Acceptance Criteria Addressed**: AC-1 ~ AC-20
- **Test Requirements**:
  - `rule` TR-9.11: 自查清单全部勾选通过
  - `rule` TR-9.12: 源码包大小 < 50MB，不含 node_modules
- **Notes**: 后续还需要录制演示视频 + 撰写项目报告（交付阶段任务，不在开发阶段执行）

---

## 任务依赖关系（v2 升级版）

```
阶段 1（环境） ─┬─ 依赖：无
  ├─ Task 1.1 MySQL/Env/Deps 验证
  ├─ Task 1.2 本地资源下载
  └─ Task 1.3 目录结构

阶段 2（数据库） ── 依赖 1.1
  └─ Task 2.1 3 表 8 条测试数据

阶段 3（后端骨架） ── 依赖 1.1, 1.3
  ├─ Task 3.1 utils 工具模块
  ├─ Task 3.2 鉴权中间件
  └─ Task 3.3 路由注册

阶段 4（后端接口） ── 依赖 2.1, 3.2, 3.3
  ├─ Task 4.1 用户认证
  ├─ Task 4.2 前台笔记
  ├─ Task 4.3 AI 摘要
  ├─ Task 4.4 后台管理
  └─ Task 4.5 统计接口

阶段 5（首页） ── 依赖 1.2, 4.2
  ├─ Task 5.1 公共样式
  └─ Task 5.2 首页（重点：高精度还原）

阶段 6（发现+搜索） ── 依赖 5.1, 5.2
  ├─ Task 6.1 发现页
  └─ Task 6.2 搜索页

阶段 7（详情+登录+个人） ── 依赖 4.1, 4.2, 4.3, 5.1
  ├─ Task 7.1 笔记详情（AI 摘要）
  ├─ Task 7.2 登录/注册
  └─ Task 7.3 个人中心

阶段 8（后台） ── 依赖 4.4, 4.5, 7.2
  ├─ Task 8.1 后台框架
  ├─ Task 8.2 三个实体 CRUD
  └─ Task 8.3 ECharts 仪表盘

阶段 9（记录+Git） ── 依赖全部
  ├─ Task 9.1 JS 效果记录
  ├─ Task 9.2 动画记录
  ├─ Task 9.3 扩展项
  ├─ Task 9.4 文档齐全
  ├─ Task 9.5 Git 提交
  └─ Task 9.6 最终自查
```

## 执行顺序图（精确到天）

| Day | 阶段 | 任务 | 预计时间 | 产出 |
|-----|------|------|---------|------|
| 1 | 阶段 1 | 1.1 + 1.2 + 1.3 | 3h | 依赖安装完成 + 目录就绪 |
| 2 | 阶段 2 | 2.1 | 3h | 3 表各 8 条测试数据 + wang_database.md |
| 3 | 阶段 3 | 3.1 + 3.2 + 3.3 | 4h | 后端骨架 + 鉴权中间件 |
| 4-5 | 阶段 4 | 4.1 → 4.2 → 4.3 → 4.4 → 4.5 | 8h | 13 个接口全部完成 |
| 6 | 阶段 5 | 5.1 + 5.2 | 6h | 公共样式 + **首页高精度还原** |
| 7 | 阶段 6 | 6.1 + 6.2 | 4h | 发现页 + 搜索页 |
| 8-9 | 阶段 7 | 7.1 → 7.2 → 7.3 | 8h | 详情页 + 登录注册 + 个人中心 |
| 10 | 阶段 8 | 8.1 → 8.2 → 8.3 | 6h | 后台管理 + 仪表盘 |
| 11 | 阶段 9 | 9.1 + 9.2 + 9.3 | 4h | JS 效果 + 动画 + 扩展项 |
| 12 | 阶段 9 | 9.4 + 9.5 + 9.6 | 3h | 文档齐全 + Git 推送 + 自查 |

**总计**：约 49 小时 / 12 天

## 关键验收抓手（每个阶段必须通过）

| 阶段 | 核心验收 | 验证方式 |
|------|---------|---------|
| 1 | mysql2 ping OK + 依赖齐全 | `node -e "require('bcryptjs'); require('jsonwebtoken')"` 不报错 |
| 2 | 3 表各 ≥ 8 条 + bcryptjs hash | `mysql -e "SELECT COUNT(*) FROM wang_note;"` |
| 3 | 401 拦截生效 | curl invalid token 看返回 |
| 4 | 13 接口全部返回 code:0 | Apifox 批量测试 |
| 5 | 首页双列瀑布流 + 底部 Tab + 品牌红位置正确 | 截图对比小红书 iOS 2024 |
| 6 | 搜索历史 localStorage | F12 Application |
| 7 | AI 摘要 + 收藏 localStorage + 登录态保持 | F12 Network + Application |
| 8 | 3 实体 CRUD + 仪表盘接口数据 | 后台操作 + Network |
| 9 | 9 次 Git 提交 + 10 条提示词 | `git log --oneline` |

## 强制防扣分检查点（Task 9.6 必须全部勾选）

| # | 检查项 | 命令 |
|---|-------|------|
| 1 | 无 node_modules | LS node_modules 是否被 gitignore |
| 2 | 无 CDN / Vue / jQuery | Grep CDN + Vue + jQuery 返回 0 |
| 3 | 详情页 URL 传参 | F12 看地址栏和 Network |
| 4 | 图表数据非写死 | Grep stat 返回值是否写死 |
| 5 | 后台未登录拦截 | 清除 token 后访问 admin.html |
| 6 | 全英文命名 | Grep 非 ASCII 文件名 |
| 7 | agents.md 完整 | Read 全文 |
| 8 | 提示词 ≥ 10 条 | 数行数 |
| 9 | 9 次 git 提交非一次性 | git log --oneline |
| 10 | 首页 index.html | Read index.html |
| 11 | viewport 正确 | F12 Elements |
| 12 | README 三项必含 | Read |
| 13 | 密码 bcryptjs 加密 | mysql 查 password_hash |
| 14 | 无带文字截图图片 | Grep images/ 排除 .css .js |
| 15 | 文件头注释 | 抽查 |
