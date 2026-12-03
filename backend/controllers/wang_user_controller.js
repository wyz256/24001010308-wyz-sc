/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户控制器（占位实现，阶段 4 补全）。
 */
const wangRes = require('../utils/wang_response');

const wangUserController = {
  register(req, res) { wangRes.ok(res, null, 'user/register 待实现'); },
  login(req, res) { wangRes.ok(res, null, 'user/login 待实现'); },
  captcha(req, res) { wangRes.ok(res, null, 'user/captcha 待实现'); },
  me(req, res) { wangRes.ok(res, req.wangUser || null, 'ok'); }
};

module.exports = wangUserController;
