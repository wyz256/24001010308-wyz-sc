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
