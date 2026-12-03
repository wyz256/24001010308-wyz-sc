/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 工具模块，密钥从 backend/.env 读取。
 */
const jwt = require('jsonwebtoken');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const wangJwt = {
  /** 签发 token，payload 一般是 { id, username, is_admin } */
  sign(payload) {
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    return jwt.sign(payload, secret, { expiresIn });
  },

  /** 验证 token，成功返回 payload，失败返回 null */
  verify(token) {
    try {
      const secret = process.env.JWT_SECRET;
      return jwt.verify(token, secret);
    } catch (e) {
      return null;
    }
  }
};

module.exports = wangJwt;
