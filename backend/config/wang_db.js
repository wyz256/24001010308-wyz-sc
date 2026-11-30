/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：MySQL 连接池，凭据从 backend/.env 读取。
 */
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const wangPool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

module.exports = wangPool;
