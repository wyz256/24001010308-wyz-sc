/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：管理员鉴权中间件，必须配合 wangAuth 使用。
 *       检查 req.wangUser.is_admin === 1，否则返回 401。
 */
const wangRes = require('../utils/wang_response');

function wangAdmin(req, res, next) {
  if (!req.wangUser || req.wangUser.is_admin !== 1) {
    return wangRes.unauthorized(res, '需要管理员权限');
  }
  next();
}

module.exports = wangAdmin;
