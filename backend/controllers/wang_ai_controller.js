/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 控制器（占位实现，阶段 4 补全）。
 */
const wangRes = require('../utils/wang_response');

const wangAiController = {
  summarize(req, res) { wangRes.ok(res, null, 'ai/summarize 待实现'); }
};

module.exports = wangAiController;
