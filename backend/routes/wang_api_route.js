/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：接口路由注册，统一由 app.js 挂载到 /api 前缀。
 *       路由分组：health / user / note / category / ai / admin
 */
const express = require('express');

// 现有控制器
const wangHealthController = require('../controllers/wang_health_controller');
const wangDatabaseController = require('../controllers/wang_database_controller');

// 占位控制器（阶段 4 实现）
const wangUserController = require('../controllers/wang_user_controller');
const wangNoteController = require('../controllers/wang_note_controller');
const wangCategoryController = require('../controllers/wang_category_controller');
const wangAiController = require('../controllers/wang_ai_controller');
const wangAdminController = require('../controllers/admin/wang_admin_controller');

// 中间件
const wangAuth = require('../middleware/wang_auth');
const wangAdmin = require('../middleware/wang_admin');

const wangApiRoute = express.Router();

// ================ 健康检查 ================
wangApiRoute.get('/health', wangHealthController.wangHealth);
wangApiRoute.post('/database/test', wangDatabaseController.wangTestDatabase);

// ================ 用户 ================
wangApiRoute.post('/user/register', wangUserController.register);
wangApiRoute.post('/user/login', wangUserController.login);
wangApiRoute.get('/user/captcha', wangUserController.captcha);
wangApiRoute.get('/user/me', wangAuth, wangUserController.me);

// ================ 前台笔记 ================
wangApiRoute.get('/note/list', wangNoteController.list);
wangApiRoute.get('/note/detail', wangNoteController.detail);
wangApiRoute.get('/note/search', wangNoteController.search);

// ================ 前台分类 ================
wangApiRoute.get('/category/list', wangCategoryController.list);

// ================ AI ================
wangApiRoute.post('/ai/summarize', wangAiController.summarize);
wangApiRoute.post('/ai/chat', wangAiController.chat);

// ================ 后台管理（需鉴权 + 管理员） ================
const wangAdminRoute = express.Router();
wangAdminRoute.use(wangAuth, wangAdmin);

// 笔记管理
wangAdminRoute.get('/note/list', wangAdminController.noteList);
wangAdminRoute.post('/note/add', wangAdminController.noteAdd);
wangAdminRoute.put('/note/update', wangAdminController.noteUpdate);
wangAdminRoute.delete('/note/delete', wangAdminController.noteDelete);

// 分类管理
wangAdminRoute.get('/category/list', wangAdminController.categoryList);
wangAdminRoute.post('/category/add', wangAdminController.categoryAdd);
wangAdminRoute.put('/category/update', wangAdminController.categoryUpdate);
wangAdminRoute.delete('/category/delete', wangAdminController.categoryDelete);

// 管理员注册（仅已登录管理员可调用）
wangAdminRoute.post('/register', wangAdminController.adminRegister);

// 用户管理
wangAdminRoute.get('/user/list', wangAdminController.userList);
wangAdminRoute.post('/user/add', wangAdminController.userAdd);
wangAdminRoute.put('/user/update', wangAdminController.userUpdate);
wangAdminRoute.delete('/user/delete', wangAdminController.userDelete);

// 仪表盘
wangAdminRoute.get('/stat/overview', wangAdminController.statOverview);

wangApiRoute.use('/admin', wangAdminRoute);

module.exports = wangApiRoute;
