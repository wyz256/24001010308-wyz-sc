/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：bcryptjs 密码加密工具。
 */
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

const wangBcrypt = {
  /** 加密明文密码 */
  hash(password) {
    return bcrypt.hashSync(password, SALT_ROUNDS);
  },

  /** 校验密码是否匹配 */
  compare(password, hash) {
    return bcrypt.compareSync(password, hash);
  }
};

module.exports = wangBcrypt;
