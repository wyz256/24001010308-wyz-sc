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
// 备用模型网关：OpenAI 兼容、无需 Key，仅在主用接口不可用（Key 失效 / 402 余额不足 / 超时）时兜底
const BACKUP_API = 'https://text.pollinations.ai/openai';
const BACKUP_MODEL = 'openai';
const FALLBACK = 'AI 摘要暂时不可用，请稍后再试。';
const AI_PROMPT = '你是一个笔记摘要助手。请用简体中文对用户提供的小红书风格笔记内容生成一段不超过 120 字的简洁摘要，保留核心观点和亮点。直接输出摘要文字，不要加前缀。';

/**
 * 调用一次 OpenAI 兼容的对话接口，返回模型输出文本；失败抛异常。
 */
async function wangCallModel(url, model, apiKey, text) {
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
  const resp = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: AI_PROMPT },
        { role: 'user', content: text }
      ],
      temperature: 0.5,
      max_tokens: 200
    }),
    signal: AbortSignal.timeout(25000)
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error('HTTP ' + resp.status + ' ' + errText.substring(0, 120));
  }
  const data = await resp.json();
  try {
    return data.choices[0].message.content || '';
  } catch (e) {
    return '';
  }
}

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

    const apiKey = process.env.SILICONFLOW_API_KEY;
    let summary = '';
    let provider = '';

    // 1) 首选硅基流动（Key 只存在于 .env）
    if (apiKey) {
      try {
        summary = await wangCallModel(SILICONFLOW_API, AI_MODEL, apiKey, trimmed);
        if (summary) provider = 'siliconflow';
      } catch (e) {
        console.error('[AI summarize] 主用接口失败：', e.message);
      }
    }

    // 2) 主用不可用（Key 失效 / 余额不足 / 超时）时切备用网关，失败重试一次，保证摘要功能可用
    if (!summary) {
      for (let i = 1; i <= 2 && !summary; i++) {
        try {
          summary = await wangCallModel(BACKUP_API, BACKUP_MODEL, '', trimmed);
          if (summary) provider = 'backup';
        } catch (e) {
          console.error('[AI summarize] 备用接口第 ' + i + ' 次失败：', e.message);
        }
      }
    }

    if (summary.length > 120) summary = summary.substring(0, 120) + '...';
    if (!summary) return wangRes.ok(res, { summary: FALLBACK, usedFallback: true, provider: 'none' });
    return wangRes.ok(res, { summary, usedFallback: false, provider });
  }
};

module.exports = wangAiController;
