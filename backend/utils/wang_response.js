/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一 JSON 响应工具，封装 {code, msg, data} 格式。
 */
const wangResponse = {
  /** 成功响应 */
  ok(res, data = null, msg = 'ok') {
    return res.json({ code: 0, msg, data });
  },

  /** 失败响应 */
  fail(res, msg = '请求失败', code = 1, data = null) {
    return res.json({ code, msg, data });
  },

  /** 401 未授权 */
  unauthorized(res, msg = '未登录或登录已过期') {
    return res.status(401).json({ code: 401, msg, data: null });
  }
};

module.exports = wangResponse;
