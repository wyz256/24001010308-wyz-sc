/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录鉴权中间件。检查请求头 Authorization: Bearer <token>，
 *       验证通过后把 payload 挂到 req.wangUser，失败返回 401。
 */
const wangJwt = require('../utils/wang_jwt');
const wangRes = require('../utils/wang_response');

function wangAuth(req, res, next) {
  const header = req.headers['authorization'] || req.headers['Authorization'];
  if (!header) {
    return wangRes.unauthorized(res, '缺少 Authorization 请求头');
  }
  const parts = header.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return wangRes.unauthorized(res, 'Authorization 格式应为 "Bearer <token>"');
  }
  const payload = wangJwt.verify(parts[1]);
  if (!payload) {
    return wangRes.unauthorized(res, 'token 无效或已过期');
  }
  req.wangUser = payload;
  next();
}

module.exports = wangAuth;
