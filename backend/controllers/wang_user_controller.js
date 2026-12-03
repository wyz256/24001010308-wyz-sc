/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用户控制器 — register / login / captcha / me。
 *       密码 bcryptjs 加密，登录成功返回 JWT token。
 */
const wangPool = require('../config/wang_db');
const wangRes = require('../utils/wang_response');
const wangBcrypt = require('../utils/wang_bcrypt');
const wangJwt = require('../utils/wang_jwt');

// 内存验证码池：key = 随机码字符串，value = { expireAt }
const wangCaptchaMap = new Map();

/** 生成图形验证码（用 canvas 本地绘制） */
function genCaptcha() {
  const code = Math.floor(1000 + Math.random() * 9000).toString(); // 4 位
  const { createCanvas } = require('canvas');
  const canvas = createCanvas(120, 40);
  const ctx = canvas.getContext('2d');
  // 背景
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(0, 0, 120, 40);
  // 干扰线
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `hsl(${Math.random() * 360}, 60%, 70%)`;
    ctx.beginPath();
    ctx.moveTo(Math.random() * 120, Math.random() * 40);
    ctx.lineTo(Math.random() * 120, Math.random() * 40);
    ctx.stroke();
  }
  // 干扰点
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `hsl(${Math.random() * 360}, 80%, 60%)`;
    ctx.fillRect(Math.random() * 120, Math.random() * 40, 2, 2);
  }
  // 文字
  ctx.fillStyle = '#333';
  ctx.font = 'bold 26px Arial';
  ctx.textAlign = 'center';
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(20 + i * 25, 28);
    ctx.rotate((Math.random() - 0.5) * 0.4);
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }
  const base64 = canvas.toDataURL('image/png');
  wangCaptchaMap.set(code, { expireAt: Date.now() + 5 * 60 * 1000 });
  // 清理过期
  for (const [k, v] of wangCaptchaMap) {
    if (v.expireAt < Date.now()) wangCaptchaMap.delete(k);
  }
  return { base64, code };
}

const wangUserController = {
  /** 注册 */
  async register(req, res) {
    const { username, password, nickname, email, captcha } = req.body;
    // 基础校验
    if (!username || !password || !nickname) {
      return wangRes.fail(res, '用户名、密码、昵称必填');
    }
    if (username.length < 3 || username.length > 20) {
      return wangRes.fail(res, '用户名长度 3-20 位');
    }
    if (password.length < 6) {
      return wangRes.fail(res, '密码至少 6 位');
    }
    // 验证码
    if (!captcha || !wangCaptchaMap.has(captcha)) {
      return wangRes.fail(res, '验证码错误或已过期');
    }
    wangCaptchaMap.delete(captcha);

    try {
      // 用户名唯一
      const [exist] = await wangPool.query(
        'SELECT id FROM wang_user WHERE username = ?', [username]
      );
      if (exist.length) return wangRes.fail(res, '用户名已存在', 1001);
      if (email) {
        const [e2] = await wangPool.query(
          'SELECT id FROM wang_user WHERE email = ?', [email]
        );
        if (e2.length) return wangRes.fail(res, '邮箱已被注册', 1002);
      }

      const hash = wangBcrypt.hash(password);
      const [r] = await wangPool.query(
        `INSERT INTO wang_user (username, password_hash, nickname, email)
         VALUES (?, ?, ?, ?)`,
        [username, hash, nickname, email || null]
      );
      return wangRes.ok(res, { userId: r.insertId }, '注册成功');
    } catch (e) {
      console.error('[user/register]', e.message);
      return wangRes.fail(res, '注册失败，请稍后再试');
    }
  },

  /** 登录 */
  async login(req, res) {
    const { username, password, captcha } = req.body;
    if (!username || !password) return wangRes.fail(res, '用户名和密码必填');
    // 验证码（阶段 7 前端接好后开启，当前先可选；若前端必传则开启）
    if (captcha && !wangCaptchaMap.has(captcha)) {
      return wangRes.fail(res, '验证码错误或已过期');
    }
    if (captcha) wangCaptchaMap.delete(captcha);

    try {
      const [rows] = await wangPool.query(
        'SELECT * FROM wang_user WHERE username = ?', [username]
      );
      if (!rows.length) return wangRes.fail(res, '用户不存在', 1003);
      const user = rows[0];
      if (!wangBcrypt.compare(password, user.password_hash)) {
        return wangRes.fail(res, '密码错误', 1004);
      }
      const token = wangJwt.sign({
        id: user.id,
        username: user.username,
        is_admin: user.is_admin
      });
      const userInfo = {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        bio: user.bio,
        email: user.email,
        is_admin: user.is_admin
      };
      return wangRes.ok(res, { token, userInfo }, '登录成功');
    } catch (e) {
      console.error('[user/login]', e.message);
      return wangRes.fail(res, '登录失败，请稍后再试');
    }
  },

  /** 图形验证码 */
  async captcha(req, res) {
    // 检查 canvas 是否可用
    let canvasMod;
    try { canvasMod = require('canvas'); } catch (e) {}
    if (!canvasMod) {
      // 兜底：base64 固定占位图 + 明文验证码（调试用）
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      wangCaptchaMap.set(code, { expireAt: Date.now() + 5 * 60 * 1000 });
      return wangRes.ok(res, {
        base64: 'data:image/svg+xml;base64,' + Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="#f5f5f5"/><text x="60" y="27" font-size="22" text-anchor="middle" fill="#333" font-family="Arial">${code}</text></svg>`
        ).toString('base64'),
        code // 注意：仅兜底调试返回明文，生产去掉
      });
    }
    const { createCanvas } = canvasMod;
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const canvas = createCanvas(120, 40);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, 120, 40);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = `hsl(${Math.random() * 360}, 60%, 70%)`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * 120, Math.random() * 40);
      ctx.lineTo(Math.random() * 120, Math.random() * 40);
      ctx.stroke();
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `hsl(${Math.random() * 360}, 80%, 60%)`;
      ctx.fillRect(Math.random() * 120, Math.random() * 40, 2, 2);
    }
    ctx.fillStyle = '#333';
    ctx.font = 'bold 26px Arial';
    ctx.textAlign = 'center';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(20 + i * 25, 28);
      ctx.rotate((Math.random() - 0.5) * 0.4);
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
    wangCaptchaMap.set(code, { expireAt: Date.now() + 5 * 60 * 1000 });
    for (const [k, v] of wangCaptchaMap) {
      if (v.expireAt < Date.now()) wangCaptchaMap.delete(k);
    }
    return wangRes.ok(res, {
      base64: canvas.toDataURL('image/png'),
      code
    });
  },

  /** 当前用户信息 */
  async me(req, res) {
    try {
      const [rows] = await wangPool.query(
        'SELECT id, username, nickname, avatar, email, bio, is_admin FROM wang_user WHERE id = ?',
        [req.wangUser.id]
      );
      if (!rows.length) return wangRes.fail(res, '用户不存在');
      return wangRes.ok(res, rows[0]);
    } catch (e) {
      return wangRes.fail(res, e.message);
    }
  }
};

module.exports = wangUserController;
