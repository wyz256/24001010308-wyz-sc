# 数据库记录（仅追加，禁止覆盖已有内容）

> 按执行顺序记录所有 SQL，仅凭本文件即可在新机器上完整重建数据库。

---

## 2026-11-30 13:56:10 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS wang_site DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

> 目前尚无业务数据表，建表与测试数据 SQL 将在对应功能开发时按顺序追加。
