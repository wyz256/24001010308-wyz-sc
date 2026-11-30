/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：接口路由注册，统一由 app.js 挂载到 /api 前缀。
 */
const express = require('express');
const wangHealthController = require('../controllers/wang_health_controller');
const wangDatabaseController = require('../controllers/wang_database_controller');

const wangApiRoute = express.Router();

// 服务与数据库健康检查
wangApiRoute.get('/health', wangHealthController.wangHealth);

// 数据库连接测试
wangApiRoute.post('/database/test', wangDatabaseController.wangTestDatabase);

module.exports = wangApiRoute;
