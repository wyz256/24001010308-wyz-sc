/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查控制器，返回统一 JSON 响应格式。
 */
const wangPool = require('../config/wang_db');

async function wangHealth(wangReq, wangRes) {
  try {
    await wangPool.query('SELECT 1 AS wangOk');
    wangRes.json({
      code: 0,
      msg: '服务与数据库连接正常',
      data: {
        wangService: 'wang-backend',
        wangPort: 9308,
        wangDatabase: process.env.DB_NAME,
        wangTime: new Date().toLocaleString('zh-CN')
      }
    });
  } catch (wangErr) {
    console.error('[健康检查失败]', wangErr);
    wangRes.json({ code: 500, msg: '数据库连接失败', data: null });
  }
}

module.exports = { wangHealth };
