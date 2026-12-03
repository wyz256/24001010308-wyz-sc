/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理控制器（占位实现，阶段 4 补全）。
 */
const wangRes = require('../../utils/wang_response');

const wangAdminController = {
  // 笔记 CRUD
  noteList(req, res) { wangRes.ok(res, { list: [], total: 0 }); },
  noteAdd(req, res) { wangRes.ok(res, null, 'admin/note/add 待实现'); },
  noteUpdate(req, res) { wangRes.ok(res, null, 'admin/note/update 待实现'); },
  noteDelete(req, res) { wangRes.ok(res, null, 'admin/note/delete 待实现'); },

  // 分类 CRUD
  categoryList(req, res) { wangRes.ok(res, { list: [], total: 0 }); },
  categoryAdd(req, res) { wangRes.ok(res, null, 'admin/category/add 待实现'); },
  categoryUpdate(req, res) { wangRes.ok(res, null, 'admin/category/update 待实现'); },
  categoryDelete(req, res) { wangRes.ok(res, null, 'admin/category/delete 待实现'); },

  // 用户 CRUD
  userList(req, res) { wangRes.ok(res, { list: [], total: 0 }); },
  userAdd(req, res) { wangRes.ok(res, null, 'admin/user/add 待实现'); },
  userUpdate(req, res) { wangRes.ok(res, null, 'admin/user/update 待实现'); },
  userDelete(req, res) { wangRes.ok(res, null, 'admin/user/delete 待实现'); },

  // 仪表盘
  statOverview(req, res) { wangRes.ok(res, null, 'admin/stat/overview 待实现'); }
};

module.exports = wangAdminController;
