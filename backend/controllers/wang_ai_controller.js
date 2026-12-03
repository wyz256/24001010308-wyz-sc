/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 控制器 — POST /api/ai/summarize。
 *       后端中转调用硅基流动 deepseek-ai/DeepSeek-V4-Flash。
 *       API Key 仅 backend/.env 中存在，前端不接触。
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const wangPool = require('../config/wang_db');
const wangRes = require('../utils/wang_response');

const SILICONFLOW_API = 'https://api.siliconflow.cn/v1/chat/completions';
const AI_MODEL = 'deepseek-ai/DeepSeek-V4-Flash';
const FALLBACK = 'AI 摘要暂时不可用，请稍后再试。';

const wangAiController = {
  /**
   * POST /api/ai/summarize
   * body: { note_id } 或 { content }
   */
  async summarize(req, res) {
    const { note_id, content } = req.body;
    let text = (content || '').trim();

    // 如果传 note_id，去数据库取
    if (!text && note_id) {
      try {
        const [rows] = await wangPool.query(
          'SELECT title, content FROM wang_note WHERE id = ?', [parseInt(note_id)]
        );
        if (!rows.length) return wangRes.fail(res, '笔记不存在');
        text = `${rows[0].title}\n${rows[0].content}`;
      } catch (e) {
        return wangRes.fail(res, '查询笔记失败');
      }
    }

    if (!text) return wangRes.fail(res, '缺少 note_id 或 content');

    // 截断防止过长
    const trimmed = text.length > 2000 ? text.substring(0, 2000) + '...' : text;

    try {
      const apiKey = process.env.SILICONFLOW_API_KEY;
      if (!apiKey) {
        return wangRes.ok(res, { summary: FALLBACK, usedFallback: true });
      }

      const resp = await fetch(SILICONFLOW_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: AI_MODEL,
          messages: [
            { role: 'system', content: '你是一个笔记摘要助手。请用简体中文对用户提供的小红书风格笔记内容生成一段不超过 120 字的简洁摘要，保留核心观点和亮点。直接输出摘要文字，不要加前缀。' },
            { role: 'user', content: trimmed }
          ],
          temperature: 0.5,
          max_tokens: 200
        })
      });

      if (!resp.ok) {
        const errText = await resp.text();
        console.error('[AI summarize] 上游错误', resp.status, errText);
        return wangRes.ok(res, { summary: FALLBACK, usedFallback: true });
      }
      const data = await resp.json();
      let summary = '';
      try {
        summary = data.choices[0].message.content || '';
      } catch (e) { summary = ''; }
      // 兜底：截断到 120 字
      if (summary.length > 120) summary = summary.substring(0, 120) + '...';
      if (!summary) summary = FALLBACK;

      return wangRes.ok(res, { summary, usedFallback: summary === FALLBACK });
    } catch (e) {
      console.error('[AI summarize]', e.message);
      return wangRes.ok(res, { summary: FALLBACK, usedFallback: true });
    }
  }
};

module.exports = wangAiController;
