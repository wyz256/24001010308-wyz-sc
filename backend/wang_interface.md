# 接口记录（仅追加，禁止覆盖已有内容）

格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

---

## 1. /api/health | GET | 创建时间 2026-11-30 13:56:10 | 最后修改 2026-11-30 13:56:10

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无

  示例：

  ```
  GET http://localhost:9308/api/health
  ```

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "服务与数据库连接正常",
    "data": {
      "wangService": "wang-backend",
      "wangPort": 9308,
      "wangDatabase": "wang_site",
      "wangTime": "2026/11/30 13:56:10"
    }
  }
  ```

  数据库异常时：

  ```json
  { "code": 500, "msg": "数据库连接失败", "data": null }
  ```

- 修改时间：2026-11-30 13:56:10

---

## 2. /api/database/test | POST | 创建时间 2026-11-30 14:00:00 | 最后修改 2026-11-30 14:00:00

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | wangUser | string | 是 | MySQL 用户名 |
  | wangPassword | string | 否 | MySQL 密码，可为空字符串 |

  示例：

  ```json
  { "wangUser": "root", "wangPassword": "******" }
  ```

- 响应格式（连接成功）：

  ```json
  {
    "code": 0,
    "msg": "数据库连接成功",
    "data": {
      "wangVersion": "8.4.0",
      "wangHost": "127.0.0.1",
      "wangUser": "root",
      "wangDatabaseCount": 8,
      "wangDatabases": ["information_schema", "mysql", "performance_schema", "sys", "wang_site"],
      "wangTime": "2026/11/30 14:00:36"
    }
  }
  ```

  响应格式（账号密码错误）：

  ```json
  {
    "code": 1,
    "msg": "用户名或密码错误，身份验证未通过",
    "data": { "wangErrorCode": "ER_ACCESS_DENIED_ERROR" }
  }
  ```

  响应格式（用户名为空）：

  ```json
  { "code": 400, "msg": "用户名不能为空", "data": null }
  ```

  响应格式（其他连接异常）：

  ```json
  {
    "code": 1,
    "msg": "数据库连接失败：<具体错误信息>",
    "data": { "wangErrorCode": "ECONNREFUSED" }
  }
  ```

- 修改时间：2026-11-30 14:00:00

---

## 3. /api/user/captcha | GET | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/user/captcha`
- HTTP 方法：`GET`
- 请求参数：无

  ```
  GET http://localhost:9308/api/user/captcha
  ```

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "base64": "data:image/svg+xml;base64,...",
      "code": "4827"
    }
  }
  ```

- 说明：返回图形验证码 base64 + 明文 code（便于前端提交），5 分钟内有效，存入服务器内存 Map。

---

## 4. /api/user/login | POST | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | username | string | 是 | 用户名 |
  | password | string | 是 | 密码（≥ 6 位） |
  | captcha | string | 否 | 图形验证码（可选） |

  ```json
  { "username": "admin", "password": "123456" }
  ```

- 响应格式（成功）：

  ```json
  {
    "code": 0,
    "msg": "登录成功",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "userInfo": {
        "id": 1,
        "username": "admin",
        "nickname": "超级管理员",
        "avatar": "/images/avatar_default.jpg",
        "bio": null,
        "email": null,
        "is_admin": 1
      }
    }
  }
  ```

  失败：`{ "code": 1003, "msg": "用户不存在", "data": null }` 或 `{ "code": 1004, "msg": "密码错误", "data": null }`

---

## 5. /api/user/register | POST | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | username | string | 是 | 3-20 位，唯一 |
  | password | string | 是 | ≥ 6 位 |
  | nickname | string | 是 | 昵称 |
  | email | string | 否 | 邮箱（唯一） |
  | captcha | string | 是 | 图形验证码 |

  ```json
  { "username": "newuser", "password": "123456", "nickname": "新人", "captcha": "4827" }
  ```

- 响应格式：

  ```json
  { "code": 0, "msg": "注册成功", "data": { "userId": 10 } }
  ```

  失败：`{ "code": 1001, "msg": "用户名已存在", "data": null }`

---

## 6. /api/user/me | GET（需 token）| 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/user/me`
- HTTP 方法：`GET`
- 请求头：`Authorization: Bearer <token>`
- 请求参数：无

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "id": 1,
      "username": "admin",
      "nickname": "超级管理员",
      "avatar": "/images/avatar_default.jpg",
      "email": null,
      "bio": null,
      "is_admin": 1
    }
  }
  ```

  未登录：`{ "code": 401, "msg": "未登录或登录已过期", "data": null }`

---

## 7. /api/note/list | GET | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/note/list`
- HTTP 方法：`GET`
- 请求参数（Query）：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | page | int | 否 | 页码，默认 1 |
  | size | int | 否 | 每页条数，默认 10 |
  | category_id | int | 否 | 分类过滤 |
  | keyword | string | 否 | 标题/正文关键词搜索 |

  ```
  GET /api/note/list?page=1&size=10&category_id=3
  ```

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "list": [
        {
          "id": 2,
          "title": "一杯手冲咖啡的故事",
          "content": "清晨六点半...",
          "cover_image": "/images/notes/note_coffee_01.jpg",
          "images": ["/images/notes/note_coffee_01.jpg"],
          "category": { "id": 3, "name": "美食" },
          "author": {
            "id": 3,
            "username": "coffee_lover",
            "nickname": "咖啡爱好者",
            "avatar": "/images/avatar_default.jpg",
            "bio": "每天一杯不快乐"
          },
          "likes": 128,
          "favorites": 45,
          "views": 234,
          "create_time": "2026-12-03T..."
        }
      ],
      "total": 8,
      "page": 1,
      "size": 10
    }
  }
  ```

---

## 8. /api/note/detail | GET | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/note/detail?id=N`
- HTTP 方法：`GET`
- 说明：自动 views+1，返回完整 author + content（比 list 多展示正文）

  ```
  GET /api/note/detail?id=1
  ```

- 响应格式：同 note/list 的单条，content 为完整正文（338+ 字）

---

## 9. /api/note/search | GET | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/note/search`
- HTTP 方法：`GET`
- 请求参数：`kw`（关键词）、`page`、`size`

  ```
  GET /api/note/search?kw=咖啡&page=1
  ```

- 响应格式：同 note/list

---

## 10. /api/category/list | GET | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/category/list`
- HTTP 方法：`GET`

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "list": [
        { "id": 1, "name": "美妆", "icon": ".wang_icon_beauty", "sort": 1, "note_count": 1 },
        { "id": 2, "name": "穿搭", "icon": ".wang_icon_outfit", "sort": 2, "note_count": 1 }
      ]
    }
  }
  ```

---

## 11. /api/ai/summarize | POST | 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/ai/summarize`
- HTTP 方法：`POST`
- 请求参数（二选一）：

  | 参数 | 类型 | 说明 |
  | --- | --- | --- |
  | note_id | int | 笔记 ID，后端自动查 content |
  | content | string | 直接传入正文 |

  ```json
  { "note_id": 1 }
  ```

- 响应格式（成功）：

  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "summary": "本篇笔记分享了夏日白衬衫的 10 种穿法...",
      "usedFallback": false
    }
  }
  ```

  上游 API Key 失效或失败时兜底：

  ```json
  { "code": 0, "msg": "ok", "data": { "summary": "AI 摘要暂时不可用，请稍后再试。", "usedFallback": true } }
  ```

- 说明：后端中转调用硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，API Key 仅 backend/.env 中存在，前端不接触。

---

## 12. 后台管理（需 token + 管理员） | 创建时间 2026-12-03 | 修改时间 2026-12-03

所有后台接口必须同时通过 `wangAuth`（Authorization Bearer token）和 `wangAdmin`（is_admin=1）中间件。

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/admin/note/list?page=&size=&keyword=&category_id=` | GET | 笔记分页列表 |
| `/api/admin/note/add` | POST | 新增笔记（body: title, content, cover_image, category_id, author_id 等） |
| `/api/admin/note/update` | PUT | 更新笔记（body: id + 可选字段） |
| `/api/admin/note/delete` | DELETE | 删除笔记（body: {id}） |
| `/api/admin/category/list` | GET | 分类列表 |
| `/api/admin/category/add` | POST | 新增分类 |
| `/api/admin/category/update` | PUT | 更新分类 |
| `/api/admin/category/delete` | DELETE | 删除分类（有笔记引用时拒绝） |
| `/api/admin/user/list?page=&size=&keyword=` | GET | 用户列表 |
| `/api/admin/user/add` | POST | 新增用户（密码 bcrypt 加密） |
| `/api/admin/user/update` | PUT | 更新用户（可选改密码） |
| `/api/admin/user/delete` | DELETE | 删除用户 |
| `/api/admin/stat/overview` | GET | 仪表盘统计 |

统一请求头：`Authorization: Bearer <admin_token>`

示例 401 响应：

```json
{ "code": 401, "msg": "需要管理员权限", "data": null }
```

---

## 13. /api/admin/stat/overview | GET（需 token + 管理员）| 创建时间 2026-12-03 | 修改时间 2026-12-03

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：`GET`
- 请求头：`Authorization: Bearer <admin_token>`

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "category_stats": [
        { "id": 3, "name": "美食", "icon": ".wang_icon_food", "count": 3 },
        { "id": 1, "name": "美妆", "icon": ".wang_icon_beauty", "count": 1 }
      ],
      "recent_7_days": [
        { "day": "2026-11-27", "count": 0 },
        { "day": "2026-11-28", "count": 1 }
      ],
      "totals": { "notes": 8, "users": 8, "categories": 8 }
    }
  }
  ```

- 说明：数据来自数据库真实统计，非写死。category_stats count 之和 = wang_note 表总数。

---

## 验证结果（2026-12-03）

阶段 4 最终验证：**26/26 全部通过**

| # | 接口 | 状态 |
| --- | --- | --- |
| 1 | GET /api/health | ✅ code=0 |
| 2 | GET /api/user/captcha | ✅ base64 返回 |
| 3 | POST /api/user/login (admin) | ✅ token 返回 |
| 4 | POST /api/user/login (xiaomei) | ✅ token 返回 |
| 5 | POST /api/user/register | ✅ 注册成功 |
| 6 | GET /api/category/list | ✅ 8 条 |
| 7 | GET /api/note/list | ✅ total=8 |
| 8 | GET /api/note/detail?id=1 | ✅ content_len=338 |
| 9 | GET /api/note/search | ✅ |
| 10 | GET /api/user/me | ✅ is_admin=1 |
| 11 | admin 无 token | ✅ 401 |
| 12 | admin 普通 token | ✅ 401 |
| 13 | GET /api/admin/note/list | ✅ |
| 14 | GET /api/admin/category/list | ✅ |
| 15 | GET /api/admin/user/list | ✅ |
| 16 | GET /api/admin/stat/overview | ✅ notes=8 |
| 17 | POST /api/ai/summarize | ✅ 返回 summary（上游 401 自动兜底） |
| 18a | admin note add | ✅ |
| 18b | admin note update (PUT) | ✅ |
| 18c | admin note delete (DELETE) | ✅ |
| 19a | admin category add | ✅ |
| 19b | admin category update (PUT) | ✅ |
| 19c | admin category delete (DELETE) | ✅ |
| 20a | admin user add | ✅ |
| 20b | admin user update (PUT) | ✅ |
| 20c | admin user delete (DELETE) | ✅ |

- 修改时间：2026-12-03


---
### GET /api/admin/category/list （修改：新增分页与关键词搜索）
- HTTP 方法：GET
- 请求参数（query）：
  - page：页码，默认 1，示例 `page=1`
  - size：每页数量，默认 10，示例 `size=10`
  - keyword：按分类名模糊搜索，可选，示例 `keyword=穿`
  - 示例：`GET /api/admin/category/list?page=1&size=10&keyword=穿`
- 响应格式（JSON）：
```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      { "id": 2, "name": "穿搭", "icon": "wang_icon_cloth", "sort": 2 }
    ],
    "total": 1,
    "page": 1,
    "size": 10
  }
}
```
- 修改时间：2026-12-06

---
### POST /api/admin/register （新增：管理员注册）
- HTTP 方法：POST
- 鉴权：需在请求头携带已登录管理员的 `Authorization: Bearer <token>`，且该账号 is_admin=1
- 请求参数（body，JSON）：
  - username：用户名，必填，示例 `"wang_admin02"`
  - password：密码，必填，长度不少于 6 位，示例 `"abc123456"`
  - nickname：昵称，可选，缺省同用户名，示例 `"运营管理员"`
  - email：邮箱，可选，示例 `"ops@example.com"`
- 请求示例：
```json
{ "username": "wang_admin02", "password": "abc123456", "nickname": "运营管理员", "email": "ops@example.com" }
```
- 响应格式（JSON）：
```json
{ "code": 0, "msg": "管理员创建成功", "data": { "id": 13 } }
```
- 失败示例：
```json
{ "code": 1, "msg": "用户名已存在", "data": null }
```
- 说明：创建的账号强制 is_admin=1，密码使用 bcryptjs 加密后存入 password_hash。
- 修改时间：2026-12-06

---

## 补充：请求 / 响应示例（2026-12-10 核对指导书后补齐）

> 依据实验指导书评分项 15「接口须含请求参数与响应示例」，以下补齐前台详情/搜索与后台 3 个实体 CRUD 的请求、响应示例。
> 所有接口统一响应结构：`{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功。

### GET /api/note/detail
- 接口路径：`/api/note/detail?id=N`
- HTTP 方法：GET
- 请求参数：`id`（笔记 id，必填），示例 `GET /api/note/detail?id=6`
- 响应格式（JSON，content 为完整正文，明显多于列表项）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 6,
    "title": "稻城亚丁｜五天四晚硬核攻略 附高反药清单",
    "content": "终于把这篇攻略攒出来了！去年国庆和朋友去稻城，全程自驾……",
    "cover_image": "images/notes/note_travel_1.jpg",
    "images_json": "[\"images/notes/note_travel_1.jpg\",\"images/notes/note_travel_2.jpg\"]",
    "category_id": 3,
    "likes": 1287,
    "favorites": 563,
    "views": 2048,
    "create_time": "2026-12-04T03:18:33.000Z",
    "author": { "id": 2, "nickname": "山野间", "avatar": "images/avatar/ava_2.jpg" }
  }
}
```
- 失败示例：

```json
{ "code": 1, "msg": "笔记不存在", "data": null }
```
- 修改时间：2026-12-10

### GET /api/note/search
- 接口路径：`/api/note/search?kw=&page=&size=`
- HTTP 方法：GET
- 请求参数：`kw`（关键词，必填）、`page`（默认 1）、`size`（默认 10），示例 `GET /api/note/search?kw=咖啡&page=1&size=10`
- 响应格式（JSON）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 9,
        "title": "咖啡续命的第 365 天",
        "cover_image": "images/notes/note_coffee_1.jpg",
        "likes": 932,
        "author_name": "咖啡不加糖"
      }
    ],
    "total": 1,
    "page": 1,
    "size": 10,
    "kw": "咖啡"
  }
}
```
- 无结果示例：

```json
{ "code": 0, "msg": "ok", "data": { "list": [], "total": 0, "page": 1, "size": 10 } }
```
- 修改时间：2026-12-10

### GET /api/admin/note/list
- HTTP 方法：GET（请求头 `Authorization: Bearer <admin_token>`）
- 请求参数：`page`、`size`、`keyword`（标题/正文模糊搜索）、`category_id`，示例 `GET /api/admin/note/list?page=1&size=10&keyword=咖啡`
- 响应格式（JSON）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 9,
        "title": "咖啡续命的第 365 天",
        "cover_image": "images/notes/note_coffee_1.jpg",
        "category_id": 4,
        "category_name": "美食",
        "author_id": 5,
        "author_name": "咖啡不加糖",
        "likes": 932,
        "favorites": 301,
        "views": 1580,
        "create_time": "2026-12-04T06:21:00.000Z"
      }
    ],
    "total": 21,
    "page": 1,
    "size": 10
  }
}
```
- 修改时间：2026-12-10

### POST /api/admin/note/add
- HTTP 方法：POST（需 token + 管理员）
- 请求参数（JSON body）：`title`、`content`、`cover_image`、`category_id`、`author_id`（必填），`images_json`、`likes`、`favorites`、`views`（可选）
- 请求示例：

```json
{
  "title": "周末露营装备清单",
  "content": "帐篷、天幕、折叠椅、瓦斯炉……",
  "cover_image": "images/notes/note_camp_1.jpg",
  "category_id": 6,
  "author_id": 3
}
```
- 响应格式（JSON）：

```json
{ "code": 0, "msg": "添加成功", "data": { "id": 22 } }
```
- 修改时间：2026-12-10

### PUT /api/admin/note/update
- HTTP 方法：PUT（需 token + 管理员）
- 请求参数（JSON body）：`id`（必填）+ 需要修改的字段（title/content/cover_image/category_id/likes/favorites/views 等）
- 请求示例：

```json
{ "id": 22, "title": "周末露营装备清单（更新）", "likes": 12 }
```
- 响应格式（JSON）：

```json
{ "code": 0, "msg": "影响 1 行", "data": null }
```
- 修改时间：2026-12-10

### DELETE /api/admin/note/delete
- HTTP 方法：DELETE（需 token + 管理员）
- 请求参数（JSON body）：`id`（必填），示例 `{ "id": 22 }`
- 响应格式（JSON）：

```json
{ "code": 0, "msg": "删除 1 条", "data": null }
```
- 修改时间：2026-12-10

### GET /api/admin/category/list
- HTTP 方法：GET（需 token + 管理员）
- 请求参数：`page`、`size`、`keyword`，示例 `GET /api/admin/category/list?page=1&size=10&keyword=穿`
- 响应格式（JSON）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [ { "id": 2, "name": "穿搭", "icon": "wang_icon_cloth", "sort": 2 } ],
    "total": 8,
    "page": 1,
    "size": 10
  }
}
```
- 修改时间：2026-12-10

### POST /api/admin/category/add
- HTTP 方法：POST（需 token + 管理员）
- 请求参数（JSON body）：`name`（必填）、`icon`、`sort`（可选）
- 请求示例：`{ "name": "数码", "icon": "wang_icon_digital", "sort": 9 }`
- 响应格式（JSON）：`{ "code": 0, "msg": "添加成功", "data": { "id": 9 } }`
- 修改时间：2026-12-10

### PUT /api/admin/category/update
- HTTP 方法：PUT（需 token + 管理员）
- 请求参数（JSON body）：`id`（必填）+ `name`/`icon`/`sort`
- 请求示例：`{ "id": 9, "name": "数码家电", "sort": 9 }`
- 响应格式（JSON）：`{ "code": 0, "msg": "影响 1 行", "data": null }`
- 修改时间：2026-12-10

### DELETE /api/admin/category/delete
- HTTP 方法：DELETE（需 token + 管理员）
- 请求参数（JSON body）：`id`（必填），示例 `{ "id": 9 }`
- 响应格式（JSON）：`{ "code": 0, "msg": "删除 1 条", "data": null }`
- 引用保护示例：`{ "code": 1, "msg": "还有 3 条笔记使用该分类，无法删除", "data": null }`
- 修改时间：2026-12-10

### GET /api/admin/user/list
- HTTP 方法：GET（需 token + 管理员）
- 请求参数：`page`、`size`、`keyword`（用户名/昵称/邮箱模糊搜索），示例 `GET /api/admin/user/list?page=1&size=10&keyword=小`
- 响应格式（JSON）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 2, "username": "xiaomei", "nickname": "小美",
        "avatar": "images/avatar/ava_2.jpg", "email": "xiaomei@example.com",
        "bio": "爱穿搭爱旅行", "is_admin": 0, "create_time": "2026-12-03T02:10:00.000Z"
      }
    ],
    "total": 11,
    "page": 1,
    "size": 10
  }
}
```
- 修改时间：2026-12-10

### POST /api/admin/user/add
- HTTP 方法：POST（需 token + 管理员）
- 请求参数（JSON body）：`username`、`password`（必填，≥6 位），`nickname`、`email`、`avatar`、`bio`（可选）
- 请求示例：

```json
{ "username": "wang_new01", "password": "abc123456", "nickname": "新用户", "email": "new@example.com" }
```
- 响应格式（JSON）：`{ "code": 0, "msg": "添加成功", "data": { "id": 12 } }`
- 修改时间：2026-12-10

### PUT /api/admin/user/update
- HTTP 方法：PUT（需 token + 管理员）
- 请求参数（JSON body）：`id`（必填）+ `nickname`/`email`/`avatar`/`bio`/`password`（可选，传 password 时重新 bcrypt 加密）
- 请求示例：`{ "id": 12, "nickname": "新用户改名", "password": "abc654321" }`
- 响应格式（JSON）：`{ "code": 0, "msg": "影响 1 行", "data": null }`
- 修改时间：2026-12-10

### DELETE /api/admin/user/delete
- HTTP 方法：DELETE（需 token + 管理员）
- 请求参数（JSON body）：`id`（必填），示例 `{ "id": 12 }`
- 响应格式（JSON）：`{ "code": 0, "msg": "删除 1 条", "data": null }`
- 未登录示例：`{ "code": 401, "msg": "token 无效或已过期", "data": null }`
- 修改时间：2026-12-10

### POST /api/ai/summarize（前端入口补充）
- HTTP 方法：POST
- 请求参数（JSON body，二选一）：`note_id`（笔记 id）或 `content`（原始文本）
- 请求示例：`{ "note_id": 6 }`
- 响应格式（JSON）：

```json
{ "code": 0, "msg": "ok", "data": { "summary": "稻城亚丁五天自驾攻略，含高反药清单与装备建议……", "usedFallback": false } }
```
- 兜底示例（上游不可用时仍返回 code=0，前端标注「兜底摘要」）：

```json
{ "code": 0, "msg": "ok", "data": { "summary": "AI 摘要暂时不可用，请稍后再试。", "usedFallback": true } }
```
- 前端入口：`frontend/note-detail.html` 正文下方「✨ AI 一键摘要」按钮
- 修改时间：2026-12-10

### GET /api/note/list（2026-12-10 调整）
- 接口路径：`/api/note/list?scope=&category_id=&keyword=&page=&size=`
- HTTP 方法：GET
- 变更说明：
  1. `scope=discover` 不再按 `id % 2` 做推荐池过滤，返回全部笔记（首页内容更完整）；
  2. `scope=local` 分类范围由 `(2,3)` 扩大为 `(2,3,4,5,6,7,8)`，用于同城页「美食 / 新热打卡 / 周末出行 / 购物」二级栏目筛选；
  3. 前端同城页按分类名 + 标题关键词做二级筛选，命中日志输出到控制台。
- 请求示例：`GET /api/note/list?scope=local&size=100`
- 响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 42,
        "title": "打卡｜星海广场新开的草莓蛋糕店",
        "content": "星海广场新开的一家小店，主打草莓奶油蛋糕……",
        "cover_image": "images/notes/note_dessert_2.jpg",
        "category": { "id": 3, "name": "美食" },
        "author": { "id": 4, "nickname": "甜品女王", "avatar": "images/avatar/ava_4.jpg" },
        "likes": 328, "favorites": 96, "views": 1820,
        "create_time": "2026-12-10T01:00:00.000Z"
      }
    ],
    "total": 38, "page": 1, "size": 100
  }
}
```
- 修改时间：2026-12-10

---

## 2026-12-13 变更：/api/ai/summarize 增加备用模型网关

- 接口路径：POST /api/ai/summarize
- 请求参数（示例）：

```json
{ "note_id": 41 }
```

- 变更说明：主用硅基流动（`SILICONFLOW_API_KEY` 仅存在于 `backend/.env`）；当主用接口返回 401（Key 失效）/
  402（余额不足）/ 超时，自动切换到备用 OpenAI 兼容网关生成摘要，避免功能不可用。
- 响应格式（示例）：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "summary": "换季干皮护肤做减法：温和洁面、保湿精华、面霜锁水，白天加防晒，暂停其他功效产品。坚持两周，起皮明显改善。",
    "usedFallback": false,
    "provider": "backup"
  }
}
```

- 字段说明：`provider` 取值 `siliconflow`（主用）/ `backup`（备用）/ `none`（两者均失败，返回兜底文案 `usedFallback: true`）。

---

## 2026-12-14 变更：/api/ai/summarize 主用通道切换为七牛云 AI 推理

- 接口路径：POST /api/ai/summarize
- HTTP 方法：POST
- 请求参数（不变，示例）：

```json
{ "note_id": 41 }
```

- 变更说明：主用通道由硅基流动改为七牛云 AI 推理（OpenAI 兼容），
  Base URL `https://api.qnaigc.com/v1`，模型 `deepseek/deepseek-v4-flash`，
  Key 写入 `backend/.env` 的 `QINIU_API_KEY`（不落代码）。
  降级顺序：七牛云 → 硅基流动（`SILICONFLOW_API_KEY`）→ 免 Key 备用网关；
  `max_tokens` 调整为 2000、超时 45s（推理型模型需预留思考 token）。
- 响应格式（实测）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "summary": "换季干皮易泛红起皮，护肤做减法更稳：温和洁面+保湿精华+面霜锁水，白天加防晒，暂停功效型产品。连用两周，起皮明显好转。",
    "usedFallback": false,
    "provider": "qiniu"
  }
}
```

- 字段说明：`provider` 取值 `qiniu`（主用）/ `siliconflow`（次选）/ `backup`（免 Key 备用）/ `none`（全部失败，`usedFallback: true`）。
- 实测：`POST /api/ai/summarize` body `{"note_id":41}` → 1.9s 返回 `provider: qiniu`。
- 修改时间：2026-12-14

---

## 2026-12-14 变更（二）：主用模型切换为免费模型 qiniu/conatus-free

- 接口路径：POST /api/ai/summarize
- HTTP 方法：POST
- 请求参数（不变）：`{ "note_id": 41 }`
- 变更说明：七牛云主用模型由 `deepseek/deepseek-v4-flash` 改为限免模型 `qiniu/conatus-free`
  （活动期 2026-10-24 至 2026-12-31，认证用户每日 1 亿 Token）；
  该模型带思考过程，`max_tokens` 调为 4000、超时 60s，避免思考 token 占满导致正文为空。
  降级顺序不变：七牛云 → 硅基流动 → 免 Key 备用网关。
- 响应格式（实测）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "summary": "换季干皮易泛红起皮，护肤做减法更稳：温和洁面、保湿精华、面霜锁水，白天加防晒，暂停其他功效型产品。连用两周，起皮明显好转。",
    "usedFallback": false,
    "provider": "qiniu"
  }
}
```

- 实测：`note_id=41` → 约 2s 返回 `provider: qiniu`。
- 修改时间：2026-12-14

---

## 2026-12-14 新增：/api/ai/chat（点点对话，多轮上下文）

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 请求参数：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | messages | array | 否 | 多轮对话数组，元素为 `{ role: 'user' \| 'assistant', content: string }`；后端只保留最近 10 条、单条截断 500 字 |
  | content | string | 否 | 单轮提问（与 `messages` 二选一） |

- 请求示例（多轮）：

```json
{
  "messages": [
    { "role": "user", "content": "推荐一个周末短途旅行，两天一夜" },
    { "role": "assistant", "content": "可以去周边山野民宿，第一天徒步看日落，第二天早起逛市集。" },
    { "role": "user", "content": "那要带什么装备？" }
  ]
}
```

- 响应格式（实测）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "reply": "两天一夜装备清单来啦👇\n\n🧥 衣物：换洗2套、舒适运动鞋、薄外套（早晚温差大）\n🪪 证件：身份证、少量现金\n🔌 电子：充电宝、手机、耳机\n🧴 洗漱：旅行装牙具、护肤品、小毛巾\n💊 其他：常用药、折叠伞、水杯、小零食\n\n轻装上阵才舒服，别塞太满～",
    "usedFallback": false,
    "provider": "qiniu"
  }
}
```

- 失败示例：`{ "code": 1, "msg": "缺少 content 或 messages", "data": null }`
- 字段说明：`provider` 取值 `qiniu` / `siliconflow` / `backup` / `none`；全部通道失败时返回友好兜底文案并置 `usedFallback: true`。
- 说明：系统提示词固定为「点点」人设（穿搭 / 美食 / 旅行 / 购物 / 笔记整理，≤150 字），Key 仅存在于 `backend/.env`。
- 实测：3 条上下文提问 → 2.2s 返回 `provider: qiniu`；前端 `ai-chat.html` 已由本地规则改为调用本接口（浏览器实测回复正常）。
- 修改时间：2026-12-14
