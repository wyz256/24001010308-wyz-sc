/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器，使用请求中传入的用户名与密码尝试真实连接 MySQL。
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function wangTestDatabase(wangReq, wangRes) {
  const wangBody = wangReq.body || {};
  const wangUser = typeof wangBody.wangUser === 'string' ? wangBody.wangUser.trim() : '';
  const wangPassword = typeof wangBody.wangPassword === 'string' ? wangBody.wangPassword : '';

  if (!wangUser) {
    return wangRes.json({ code: 400, msg: '用户名不能为空', data: null });
  }

  const wangHost = process.env.DB_HOST || '127.0.0.1';
  let wangConnection = null;

  try {
    wangConnection = await mysql.createConnection({
      host: wangHost,
      user: wangUser,
      password: wangPassword,
      connectTimeout: 5000
    });

    const [wangVersionRows] = await wangConnection.query('SELECT VERSION() AS wangVersion');
    const [wangDbRows] = await wangConnection.query('SHOW DATABASES');
    const wangDatabases = wangDbRows.map(function (wangRow) {
      return wangRow.Database;
    });

    return wangRes.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        wangVersion: wangVersionRows[0].wangVersion,
        wangHost: wangHost,
        wangUser: wangUser,
        wangDatabaseCount: wangDatabases.length,
        wangDatabases: wangDatabases,
        wangTime: new Date().toLocaleString('zh-CN')
      }
    });
  } catch (wangErr) {
    console.error('[数据库连接失败]', wangErr.code || 'UNKNOWN', wangErr.message);
    const wangMsg =
      wangErr.code === 'ER_ACCESS_DENIED_ERROR'
        ? '用户名或密码错误，身份验证未通过'
        : '数据库连接失败：' + wangErr.message;
    return wangRes.json({
      code: 1,
      msg: wangMsg,
      data: { wangErrorCode: wangErr.code || 'UNKNOWN' }
    });
  } finally {
    if (wangConnection) {
      try {
        await wangConnection.end();
      } catch (wangCloseErr) {
        console.error('[数据库连接关闭异常]', wangCloseErr.message);
      }
    }
  }
}

module.exports = { wangTestDatabase };
