/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 控制器 — POST /api/ai/summarize（笔记摘要）、POST /api/ai/chat（点点对话）。
 *       后端中转调用七牛云 AI 推理平台（qiniu/conatus-free 免费模型，OpenAI 兼容）。
 *       主用不可用时依次降级：硅基流动 → 免 Key 备用网关。API Key 仅 backend/.env 中存在。
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const wangPool = require('../config/wang_db');
const wangRes = require('../utils/wang_response');

// 首选：七牛云 AI 推理（OpenAI 兼容，qiniu/conatus-free 免费模型，每日赠送额度）
const QINIU_API = 'https://api.qnaigc.com/v1/chat/completions';
const QINIU_MODEL = 'qiniu/conatus-free';
// 次选：硅基流动
const SILICONFLOW_API = 'https://api.siliconflow.cn/v1/chat/completions';
const AI_MODEL = 'deepseek-ai/DeepSeek-V4-Flash';
// 最后兜底：OpenAI 兼容、无需 Key
const BACKUP_API = 'https://text.pollinations.ai/openai';
const BACKUP_MODEL = 'openai';

const SUMMARY_PROMPT = '你是一个笔记摘要助手。请用简体中文对用户提供的小红书风格笔记内容生成一段不超过 120 字的简洁摘要，保留核心观点和亮点。直接输出摘要文字，不要加前缀。';
const SUMMARY_FALLBACK = 'AI 摘要暂时不可用，请稍后再试。';

const CHAT_PROMPT = '你是小红书风格社区的小助手「点点」，擅长穿搭、美食探店、旅行攻略、购物凑单和笔记整理。请用简体中文、像朋友聊天一样回答，语气亲切自然，可用短句分点，控制在 150 字以内。不要暴露你是哪个模型，也不要编造未提供的信息。';
const CHAT_FALLBACK = '网络开小差了，请稍后再试～';

/**
 * 调用一次 OpenAI 兼容的对话接口，返回模型输出文本；失败抛异常。
 */
async function wangCallModel(url, model, apiKey, messages) {
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = 'Bearer ' + apiKey;
  const resp = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.5,
      max_tokens: 4000
    }),
    signal: AbortSignal.timeout(60000)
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

/**
 * 统一降级链：七牛云 → 硅基流动 → 免 Key 备用网关（失败重试一次）。
 * 返回 { text, provider }，全部失败时 text 为空、provider 为 'none'。
 */
async function wangGenerate(messages) {
  const qiniuKey = process.env.QINIU_API_KEY;
  const siliconKey = process.env.SILICONFLOW_API_KEY;

  // 1) 首选七牛云 AI 推理（Key 只存在于 .env）
  if (qiniuKey) {
    try {
      const text = await wangCallModel(QINIU_API, QINIU_MODEL, qiniuKey, messages);
      if (text) return { text, provider: 'qiniu' };
    } catch (e) {
      console.error('[AI] 七牛云接口失败：', e.message);
    }
  }

  // 2) 次选硅基流动
  if (siliconKey) {
    try {
      const text = await wangCallModel(SILICONFLOW_API, AI_MODEL, siliconKey, messages);
      if (text) return { text, provider: 'siliconflow' };
    } catch (e) {
      console.error('[AI] 硅基流动接口失败：', e.message);
    }
  }

  // 3) 以上均不可用（Key 缺失 / 失效 / 余额不足 / 超时）时切备用网关，失败重试一次
  for (let i = 1; i <= 2; i++) {
    try {
      const text = await wangCallModel(BACKUP_API, BACKUP_MODEL, '', messages);
      if (text) return { text, provider: 'backup' };
    } catch (e) {
      console.error('[AI] 备用接口第 ' + i + ' 次失败：', e.message);
    }
  }

  return { text: '', provider: 'none' };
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

    let { text: summary, provider } = await wangGenerate([
      { role: 'system', content: SUMMARY_PROMPT },
      { role: 'user', content: trimmed }
    ]);

    if (summary.length > 120) summary = summary.substring(0, 120) + '...';
    if (!summary) return wangRes.ok(res, { summary: SUMMARY_FALLBACK, usedFallback: true, provider: 'none' });
    return wangRes.ok(res, { summary, usedFallback: false, provider });
  },

  /**
   * POST /api/ai/chat
   * body: { messages: [{ role, content }] } 或 { content }（单轮）
   */
  async chat(req, res) {
    const { messages, content } = req.body || {};

    // 只接受 user / assistant 角色，最多保留最近 10 条，单条截断 500 字
    let list = Array.isArray(messages) ? messages : [];
    list = list
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' && m.content.trim())
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content.trim().substring(0, 500) }));

    if (!list.length && content) {
      list = [{ role: 'user', content: String(content).trim().substring(0, 500) }];
    }
    if (!list.length) return wangRes.fail(res, '缺少 content 或 messages');

    const { text: reply, provider } = await wangGenerate([
      { role: 'system', content: CHAT_PROMPT },
      ...list
    ]);

    if (!reply) return wangRes.ok(res, { reply: CHAT_FALLBACK, usedFallback: true, provider: 'none' });
    return wangRes.ok(res, { reply, usedFallback: false, provider });
  }
};

module.exports = wangAiController;