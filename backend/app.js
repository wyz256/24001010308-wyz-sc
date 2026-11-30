/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 服务入口。端口 9308，所有接口以 /api/ 为前缀，
 *       并以 express.static 托管 frontend/ 目录，支持所有跨域访问。
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '.env') });

const wangApiRoute = require('./routes/wang_api_route');

const wangApp = express();
const wangPort = 9308;

// 支持所有跨域访问
wangApp.use(cors());
wangApp.use(express.json());
wangApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
const wangFrontendDir = path.join(__dirname, '..', 'frontend');
wangApp.use(express.static(wangFrontendDir));
// 根目录下的 index.html 作为站点首页，同时保留 /frontend/* 形式的静态路径
wangApp.use('/frontend', express.static(wangFrontendDir));
wangApp.get('/', (wangReq, wangRes) => {
  wangRes.sendFile(path.join(__dirname, '..', 'index.html'));
});
wangApp.get('/index.html', (wangReq, wangRes) => {
  wangRes.sendFile(path.join(__dirname, '..', 'index.html'));
});

// 业务接口统一挂载在 /api 前缀下
wangApp.use('/api', wangApiRoute);

// 404 处理
wangApp.use((wangReq, wangRes) => {
  wangRes.status(404).json({ code: 404, msg: '接口或资源不存在', data: null });
});

// 统一异常处理
wangApp.use((wangErr, wangReq, wangRes, wangNext) => {
  console.error('[服务异常]', wangErr);
  wangRes.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

wangApp.listen(wangPort, () => {
  console.log(`服务已启动：http://localhost:${wangPort}`);
  console.log(`接口前缀：http://localhost:${wangPort}/api`);
});
