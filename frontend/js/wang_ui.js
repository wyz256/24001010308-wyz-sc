/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-12-06 | 大模型：DeepSeek-V4.1-Flash
 * 说明：与页面风格统一的提示弹窗 / 确认弹窗，用于替换浏览器原生 alert / confirm
 * 用法：直接引入本文件后，原有 alert('xxx') 会自动变成 App 风格弹窗；
 *      需要二次确认时调用 wangConfirm('文案', onOk, onCancel)
 */
(function () {
  var STYLE_ID = 'wangUiStyle';
  var current = null;

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var css =
      '.wang-ui-mask{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99990;' +
      'display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s;}' +
      '.wang-ui-mask.show{opacity:1;}' +
      '.wang-ui-dialog{width:min(88vw,340px);max-height:80vh;display:flex;flex-direction:column;background:#fff;border-radius:16px;overflow:hidden;' +
      'transform:scale(.88);transition:transform .22s cubic-bezier(.3,1.2,.5,1);box-shadow:0 8px 40px rgba(0,0,0,.18);}' +
      '.wang-ui-mask.show .wang-ui-dialog{transform:scale(1);}' +
      '.wang-ui-body{padding:24px 20px 18px;text-align:center;overflow-y:auto;}' +
      '.wang-ui-title{font-size:16px;font-weight:700;color:#222;margin-bottom:8px;}' +
      '.wang-ui-msg{font-size:14px;color:#333;line-height:1.6;word-break:break-word;}' +
      '.wang-ui-btns{display:flex;flex:0 0 auto;border-top:1px solid #f0f0f0;}' +
      '.wang-ui-btn{flex:1;height:50px;border:none;background:#fff;font-size:16px;font-weight:600;cursor:pointer;}' +
      '.wang-ui-btn:active{background:#f7f7f7;}' +
      '.wang-ui-btn.cancel{color:#666;border-right:1px solid #f0f0f0;font-weight:500;}' +
      '.wang-ui-btn.ok{color:#FF2442;}';
    var s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = css;
    document.head.appendChild(s);
  }

  function close() {
    if (!current) return;
    var m = current;
    m.classList.remove('show');
    setTimeout(function () { if (m && m.parentNode) m.parentNode.removeChild(m); }, 220);
    current = null;
  }

  function build(opts) {
    injectStyle();
    close();
    var mask = document.createElement('div');
    mask.className = 'wang-ui-mask';
    var dialog = document.createElement('div');
    dialog.className = 'wang-ui-dialog';

    var body = document.createElement('div');
    body.className = 'wang-ui-body';
    var html = '';
    if (opts.title) html += '<div class="wang-ui-title">' + opts.title + '</div>';
    html += '<div class="wang-ui-msg">' + opts.message + '</div>';
    body.innerHTML = html;
    dialog.appendChild(body);

    var btns = document.createElement('div');
    btns.className = 'wang-ui-btns';
    if (opts.cancelText) {
      var c = document.createElement('button');
      c.className = 'wang-ui-btn cancel';
      c.textContent = opts.cancelText;
      c.onclick = function () { close(); if (opts.onCancel) opts.onCancel(); };
      btns.appendChild(c);
    }
    var ok = document.createElement('button');
    ok.className = 'wang-ui-btn ok';
    ok.textContent = opts.okText || '确定';
    ok.onclick = function () { close(); if (opts.onOk) opts.onOk(); };
    btns.appendChild(ok);
    dialog.appendChild(btns);

    mask.appendChild(dialog);
    document.body.appendChild(mask);
    requestAnimationFrame(function () { mask.classList.add('show'); });
    // 点遮罩关闭（仅普通提示，确认框不误触）
    mask.addEventListener('click', function (e) {
      if (e.target === mask && !opts.cancelText) close();
    });
    current = mask;
    return mask;
  }

  // 提示弹窗
  window.wangAlert = function (message, title) {
    return build({ message: String(message == null ? '' : message), title: title || '' });
  };

  // 确认弹窗（回调式，兼容需要保留原生阻塞语义的调用）
  window.wangConfirm = function (message, onOk, onCancel, title) {
    return build({
      message: String(message == null ? '' : message),
      title: title || '',
      okText: '确定',
      cancelText: '取消',
      onOk: onOk,
      onCancel: onCancel
    });
  };

  // 覆盖原生 alert，使全站原生弹窗自动变为 App 风格
  window.alert = function (msg) { window.wangAlert(msg, ''); };
})();