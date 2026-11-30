/**
 * 姓名：王宇智 | 学号：24001010308 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页面逻辑，调用 POST /api/database/test。
 */
(function () {
  var wangForm = document.getElementById('wangDbForm');
  var wangUserInput = document.getElementById('wangUser');
  var wangPasswordInput = document.getElementById('wangPassword');
  var wangSubmitBtn = document.getElementById('wangSubmitBtn');
  var wangAlert = document.getElementById('wangAlert');
  var wangResult = document.getElementById('wangResult');
  var wangResultList = document.getElementById('wangResultList');

  // 提示信息：成功与失败共用同一区域
  function wangShowAlert(wangType, wangMessage) {
    wangAlert.className = 'wang_alert wang_alert_show ' + wangType;
    wangAlert.textContent = wangMessage;
  }

  function wangHideResult() {
    wangResult.hidden = true;
    wangResultList.innerHTML = '';
  }

  // 渲染成功连接后返回的数据
  function wangRenderResult(wangData) {
    var wangRows = [
      ['数据库版本', wangData.wangVersion],
      ['连接主机', wangData.wangHost],
      ['登录用户', wangData.wangUser],
      ['数据库数量', String(wangData.wangDatabaseCount)],
      ['数据库列表', (wangData.wangDatabases || []).join('、')],
      ['检测时间', wangData.wangTime]
    ];
    wangResultList.innerHTML = '';
    wangRows.forEach(function (wangRow) {
      var wangLi = document.createElement('li');
      var wangKey = document.createElement('span');
      wangKey.textContent = wangRow[0];
      wangLi.appendChild(wangKey);
      wangLi.appendChild(document.createTextNode(wangRow[1] == null ? '-' : wangRow[1]));
      wangResultList.appendChild(wangLi);
    });
    wangResult.hidden = false;
  }

  wangForm.addEventListener('submit', function (wangEvent) {
    wangEvent.preventDefault();

    var wangUser = wangUserInput.value.trim();
    var wangPassword = wangPasswordInput.value;

    if (!wangUser) {
      wangHideResult();
      wangShowAlert('wang_alert_error', '请输入数据库用户名后再测试连接');
      console.error('[数据库测试] 用户名为空，已阻止请求');
      return;
    }

    wangSubmitBtn.disabled = true;
    wangSubmitBtn.textContent = '连接中…';
    wangHideResult();
    wangShowAlert('wang_alert_success', '正在尝试连接数据库，请稍候…');

    fetch('/api/database/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wangUser: wangUser, wangPassword: wangPassword })
    })
      .then(function (wangResponse) {
        return wangResponse.json();
      })
      .then(function (wangRes) {
        // 服务器返回的数据输出到控制台
        console.log('[数据库测试] 接口返回：', wangRes);
        if (wangRes.code === 0) {
          wangShowAlert('wang_alert_success', '连接成功：' + wangRes.msg);
          wangRenderResult(wangRes.data || {});
        } else {
          wangShowAlert('wang_alert_error', '连接失败：' + wangRes.msg);
        }
      })
      .catch(function (wangError) {
        // 错误信息输出到控制台
        console.error('[数据库测试] 请求异常：', wangError);
        wangShowAlert(
          'wang_alert_error',
          '请求失败：' + wangError.message + '（请确认后端服务已启动，且通过 http://localhost:9308/database.html 访问本页面）'
        );
      })
      .finally(function () {
        wangSubmitBtn.disabled = false;
        wangSubmitBtn.textContent = '连接数据库';
      });
  });
})();
