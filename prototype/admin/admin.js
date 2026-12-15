/* ==========================================================================
   生成式人工智能青少年模式的多主体协同治理机制研究 · 项目数字展厅
   演示后台脚本（prototype/admin/admin.js）

   说明：
   - 纯前端演示后台：登录、内容编辑与图片替换都用于展示“后台修改 → 首页变化”
     的完整交互链路；不是正式安全认证，也不连接服务器数据库或对象存储。
   - 修改保存在浏览器 localStorage（yag_demo_content_v1），首页同源读取。
   ========================================================================== */
(function () {
  'use strict';

  var store = window.YagContent;

  function byId(id) {
    return document.getElementById(id);
  }

  var loginView = byId('login-view');
  var loginForm = byId('login-form');
  var loginUser = byId('login-user');
  var loginPass = byId('login-pass');
  var loginError = byId('login-error');
  var togglePass = byId('toggle-pass');
  var fillDemo = byId('fill-demo');
  var adminShell = byId('admin-shell');
  var adminNav = byId('admin-nav');
  var adminMain = byId('admin-main');
  var adminToast = byId('admin-toast');
  var saveStatus = byId('save-status');
  var saveStatusText = byId('save-status-text');
  var saveNowBtn = byId('save-now');
  var resetAllBtn = byId('reset-all');
  var logoutBtn = byId('logout');
  var libraryModal = byId('library-modal');
  var libraryGrid = byId('library-grid');
  var libraryClose = byId('library-close');

  if (!store) {
    if (loginForm) {
      var warn = document.createElement('p');
      warn.className = 'form-error';
      warn.setAttribute('role', 'alert');
      warn.textContent = '未能加载演示内容存储脚本（shared/store.js）。请通过本地 HTTP 服务访问 prototype/ 目录后重试。';
      loginForm.parentNode.insertBefore(warn, loginForm);
    }
    return;
  }

  /* ------------------------------ 基础数据 ------------------------------ */

  var LOGIN_USER = 'admin';
  var LOGIN_PASS = 'youth2026';
  var SESSION_KEY = 'yag_admin_demo_session';

  var PANELS = [
    {
      id: 'hero', no: '00', label: '首屏轮播', anchor: 'top',
      desc: '替换首屏 4 张轮播图片，编辑主标题、简介、媒体说明与轮播节奏。保存后首页首屏即时更新。'
    },
    {
      id: 'achievements', no: '01', label: '项目成果', anchor: 'achievements',
      desc: '编辑“项目成果”区块标题、说明与四项初始成果数据。请保留对专利、论文和课题申报状态的审慎口径。'
    },
    {
      id: 'about', no: '02', label: '项目概述', anchor: 'about',
      desc: '编辑“项目概述”的标题、导语、正文与三个研究支柱。'
    },
    {
      id: 'questions', no: '03', label: '核心研究问题', anchor: 'questions',
      desc: '编辑“核心研究问题”的标题、导语与三个问题。'
    },
    {
      id: 'timeline', no: '04', label: '建设历程', anchor: 'timeline',
      desc: '编辑“建设历程”的标题、说明与四个阶段文字。正式版将支持增删、排序、配图、视频与附件。'
    },
    {
      id: 'video', no: '05', label: '项目视频', anchor: 'video',
      desc: '编辑“项目视频”区块的标题与说明。真实视频上传与播放将在正式后台阶段实现。'
    },
    {
      id: 'team', no: '06', label: '团队风采', anchor: 'team',
      desc: '编辑团队介绍、四个档案位文案与三张“调研掠影”图片。成员真实信息需核实后录入。'
    },
    {
      id: 'letters', no: '07', label: '手写信', anchor: 'letters',
      desc: '编辑“手写信”区块的标题与说明；扫描件上传与公开授权流程将在正式后台阶段实现。'
    },
    {
      id: 'updates', no: '08', label: '项目动态', anchor: 'updates',
      desc: '编辑“项目动态”的标题、导语与三条动态内容。'
    },
    {
      id: 'contact', no: '09', label: '页脚与联系', anchor: 'contact',
      desc: '编辑页脚说明与“关于项目”页面预留的联系信息文案。'
    }
  ];

  var defaults = store.getDefault();
  var SLOTS = {};

  defaults.hero.slides.forEach(function (item, index) {
    SLOTS['hero-' + index] = {
      id: 'hero-' + index,
      kind: 'hero',
      index: index,
      itemPath: 'hero.slides.' + index,
      defaultItem: item
    };
  });
  defaults.team.gallery.forEach(function (item, index) {
    SLOTS['team-' + index] = {
      id: 'team-' + index,
      kind: 'team',
      index: index,
      itemPath: 'team.gallery.' + index,
      defaultItem: item
    };
  });

  /* ------------------------------ 运行状态 ------------------------------ */

  var content = store.load();
  var activePanel = 'hero';
  var sessionActive = false;
  var saveTimer = null;
  var toastTimer = null;
  var librarySlot = null;
  var resetArmed = false;
  var resetArmTimer = null;

  /* ------------------------------ 工具函数 ------------------------------ */

  var HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function esc(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (ch) {
      return HTML_ESCAPES[ch];
    });
  }

  function pad2(value) {
    return value < 10 ? '0' + value : String(value);
  }

  function nowLabel() {
    var date = new Date();
    return pad2(date.getHours()) + ':' + pad2(date.getMinutes()) + ':' + pad2(date.getSeconds());
  }

  function splitLines(value) {
    return String(value || '')
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(Boolean);
  }

  function fieldId(path) {
    return 'fld-' + String(path).replace(/[^a-zA-Z0-9]+/g, '-');
  }

  function showToast(message, isError) {
    if (!adminToast) return;
    adminToast.textContent = message;
    adminToast.classList.toggle('is-error', Boolean(isError));
    adminToast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      adminToast.classList.remove('is-visible');
    }, isError ? 4200 : 3200);
  }

  function setSaveStatus(message, state) {
    if (saveStatus) saveStatus.dataset.state = state || 'saved';
    if (saveStatusText) saveStatusText.textContent = message;
  }

  function describeSaveError(error) {
    if (!error) return '本机存储不可用';
    if (error.name === 'QuotaExceededError' || error.code === 22) {
      return '浏览器本地存储空间不足，请恢复默认内容或减少图片后重试';
    }
    return error.message || '浏览器拒绝了本地存储写入';
  }

  function persistNow(quiet) {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    var result = store.save(content);
    if (result && result.ok) {
      setSaveStatus('已保存到本机浏览器 · ' + nowLabel(), 'saved');
      if (!quiet) showToast('已保存并应用 · 首页会在同一浏览器中同步更新');
      return true;
    }
    var reason = describeSaveError(result && result.error);
    setSaveStatus('保存失败：' + reason, 'error');
    showToast('保存失败：' + reason, true);
    return false;
  }

  function markPendingSave() {
    if (!sessionActive) return;
    setSaveStatus('有未保存修改，正在保存…', 'saving');
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      saveTimer = null;
      persistNow(true);
    }, 300);
  }

  /* ------------------------------ 登录与会话 ------------------------------ */

  function readSession() {
    try {
      return window.sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (error) {
      return false;
    }
  }

  function writeSession(on) {
    try {
      if (on) window.sessionStorage.setItem(SESSION_KEY, '1');
      else window.sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      /* 会话存储不可用时仍允许登录，只是刷新后需要重新登录。 */
    }
  }

  function setPasswordVisibility(show) {
    if (!loginPass || !togglePass) return;
    loginPass.type = show ? 'text' : 'password';
    togglePass.textContent = show ? '隐藏' : '显示';
    togglePass.setAttribute('aria-pressed', show ? 'true' : 'false');
    togglePass.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
  }

  function clearLoginError() {
    if (loginError) {
      loginError.hidden = true;
      loginError.textContent = '';
    }
    if (loginUser) loginUser.removeAttribute('aria-invalid');
    if (loginPass) loginPass.removeAttribute('aria-invalid');
  }

  function disarmReset() {
    resetArmed = false;
    if (resetArmTimer) {
      clearTimeout(resetArmTimer);
      resetArmTimer = null;
    }
    if (resetAllBtn) {
      resetAllBtn.classList.remove('is-armed');
      resetAllBtn.textContent = '恢复默认内容';
    }
  }

  function showLogin() {
    sessionActive = false;
    if (adminShell) adminShell.hidden = true;
    if (loginView) loginView.hidden = false;
    if (loginForm) loginForm.reset();
    clearLoginError();
    setPasswordVisibility(false);
    disarmReset();
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (libraryModal && libraryModal.open) {
      if (typeof libraryModal.close === 'function') libraryModal.close();
      else libraryModal.removeAttribute('open');
    }
    librarySlot = null;
  }

  function enterDashboard() {
    sessionActive = true;
    content = store.load();
    activePanel = 'hero';
    if (loginView) loginView.hidden = true;
    if (adminShell) adminShell.hidden = false;
    if (loginPass) loginPass.value = '';
    clearLoginError();
    disarmReset();
    renderNav();
    renderPanel();
    var persistent = store.isPersistent();
    setSaveStatus(
      persistent ? '已载入本机内容' : '本机存储不可用，修改仅保存在当前页面',
      persistent ? 'saved' : 'error'
    );
    window.scrollTo(0, 0);
  }

  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var user = loginUser ? loginUser.value.trim() : '';
      var pass = loginPass ? loginPass.value : '';
      if (user === LOGIN_USER && pass === LOGIN_PASS) {
        clearLoginError();
        writeSession(true);
        enterDashboard();
        showToast('已进入演示后台 · 修改将保存在当前浏览器');
        return;
      }
      if (loginError) {
        loginError.textContent = '账号或密码不正确。演示账号：admin，演示密码：youth2026。';
        loginError.hidden = false;
      }
      if (loginUser) loginUser.setAttribute('aria-invalid', 'true');
      if (loginPass) {
        loginPass.setAttribute('aria-invalid', 'true');
        loginPass.value = '';
        loginPass.focus();
      }
    });
  }

  if (loginUser) loginUser.addEventListener('input', clearLoginError);
  if (loginPass) loginPass.addEventListener('input', clearLoginError);

  if (togglePass) {
    togglePass.addEventListener('click', function () {
      var show = loginPass && loginPass.type === 'password';
      setPasswordVisibility(show);
      if (loginPass) loginPass.focus();
    });
  }

  if (fillDemo) {
    fillDemo.addEventListener('click', function () {
      if (loginUser) loginUser.value = LOGIN_USER;
      if (loginPass) loginPass.value = LOGIN_PASS;
      clearLoginError();
      if (loginPass) loginPass.focus();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
      var saved = persistNow(true);
      writeSession(false);
      disarmReset();
      showLogin();
      showToast(
        saved ? '已退出演示后台 · 修改已保存在当前浏览器' : '已退出演示后台 · 存在未保存的修改',
        !saved
      );
    });
  }

  /* ------------------------------ 表单构建 ------------------------------ */

  function textField(label, path, opts) {
    opts = opts || {};
    var id = fieldId(path);
    var raw = store.getByPath(content, path);
    var value = Array.isArray(raw) ? raw.join('\n') : (raw === null || raw === undefined ? '' : String(raw));
    var rows = opts.rows || 3;
    var maxLength = opts.maxLength || 160;
    var cls = opts.serif ? ' class="field__input--serif"' : '';
    var control;

    if (opts.textarea) {
      control = '<textarea id="' + id + '" data-path="' + esc(path) + '" rows="' + rows +
        '" maxlength="' + maxLength + '"' + (opts.lines ? ' data-lines="1"' : '') + cls + '>' +
        esc(value) + '</textarea>';
    } else {
      control = '<input id="' + id + '" type="text" data-path="' + esc(path) + '" value="' +
        esc(value) + '" maxlength="' + maxLength + '" autocomplete="off"' + cls + '>';
    }

    return '<div class="field' + (opts.full ? ' field--full' : '') +
      (opts.compact ? ' field--compact' : '') + '"><label for="' + id + '">' + esc(label) +
      '</label>' + control + (opts.hint ? '<p class="field__hint">' + esc(opts.hint) + '</p>' : '') + '</div>';
  }

  function numberField(label, path, opts) {
    opts = opts || {};
    var id = fieldId(path);
    var raw = store.getByPath(content, path);
    var value = raw === null || raw === undefined ? 0 : raw;
    var min = opts.min === undefined ? 0 : opts.min;
    var max = opts.max === undefined ? 999 : opts.max;
    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
      '<input id="' + id + '" type="number" data-path="' + esc(path) + '" min="' + min +
      '" max="' + max + '" step="1" inputmode="numeric" value="' + esc(value) + '">' +
      (opts.hint ? '<p class="field__hint">' + esc(opts.hint) + '</p>' : '') + '</div>';
  }

  function selectField(label, path, options, opts) {
    opts = opts || {};
    var id = fieldId(path);
    var raw = store.getByPath(content, path);
    var current = raw === null || raw === undefined ? '' : String(raw);
    var list = options.slice();
    var found = list.some(function (option) { return String(option.value) === current; });
    if (!found) list.push({ value: current, label: current + ' 毫秒（当前值）' });

    var rendered = list.map(function (option) {
      var selected = String(option.value) === current ? ' selected' : '';
      return '<option value="' + esc(option.value) + '"' + selected + '>' + esc(option.label) + '</option>';
    }).join('');

    return '<div class="field"><label for="' + id + '">' + esc(label) + '</label>' +
      '<select id="' + id + '" data-path="' + esc(path) + '" data-number="1">' + rendered + '</select>' +
      (opts.hint ? '<p class="field__hint">' + esc(opts.hint) + '</p>' : '') + '</div>';
  }

  function switchField(label, path, hint) {
    var id = fieldId(path);
    var checked = Boolean(store.getByPath(content, path));
    return '<label class="switch"><input id="' + id + '" type="checkbox" data-path="' + esc(path) + '"' +
      (checked ? ' checked' : '') + '><span class="switch__track" aria-hidden="true">' +
      '<span class="switch__thumb"></span></span><span class="switch__text"><strong>' + esc(label) +
      '</strong>' + (hint ? '<span>' + esc(hint) + '</span>' : '') + '</span></label>';
  }

  function editorSection(title, desc, inner, count) {
    return '<section class="editor-section"><div class="editor-section__head"><div><h2>' +
      esc(title) + '</h2>' + (desc ? '<p>' + esc(desc) + '</p>' : '') + '</div>' +
      (count ? '<span class="editor-section__count">' + esc(count) + '</span>' : '') +
      '</div>' + inner + '</section>';
  }

  function editorCard(no, title, hint, inner) {
    return '<div class="editor-card"><div class="editor-card__head"><span class="editor-card__no">' +
      esc(no) + '</span><h3>' + esc(title) + '</h3>' +
      (hint ? '<span>' + esc(hint) + '</span>' : '') + '</div>' + inner + '</div>';
  }

  function noticeCard(html) {
    return '<div class="notice-card"><span class="notice-card__mark" aria-hidden="true">i</span><div>' +
      html + '</div></div>';
  }

  function placeholderPanel(title, desc, items) {
    var list = items.map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('');
    return '<div class="placeholder-panel"><span class="admin-eyebrow admin-eyebrow--blue">UPCOMING / 正式阶段</span>' +
      '<h2>' + esc(title) + '</h2><p>' + esc(desc) + '</p><ul class="placeholder-panel__list">' +
      list + '</ul></div>';
  }

  /* ------------------------------ 图片槽位 ------------------------------ */

  function slotData(slotId) {
    var slot = SLOTS[slotId];
    if (!slot) return null;
    return { slot: slot, item: store.getByPath(content, slot.itemPath) };
  }

  function sourceLabel(src) {
    if (!src) return '未设置';
    if (src.indexOf('data:') === 0) return '本机上传 · 仅存当前浏览器';
    for (var i = 0; i < store.DEMO_LIBRARY.length; i += 1) {
      if (store.DEMO_LIBRARY[i].src === src) return '演示图库 · ' + store.DEMO_LIBRARY[i].label;
    }
    return '演示图片';
  }

  function imageSlotHtml(slotId) {
    var data = slotData(slotId);
    if (!data || !data.item) return '';
    var slot = data.slot;
    var item = data.item;
    var number = slot.index + 1;
    var isHero = slot.kind === 'hero';
    var title = isHero ? '第 ' + number + ' 张轮播图' : '团队掠影 ' + pad2(number);
    var tag = (isHero ? 'HERO ' : 'FIELD ') + pad2(number);
    var hint = isHero
      ? '建议 16:9 横图；上传后自动居中裁切并压缩为 1600×900 的 JPEG。'
      : '演示图片不代表真实团队成员或活动；上传后同样压缩为 1600×900。';
    var fieldHtml = isHero
      ? textField('替代文本（无障碍）', slot.itemPath + '.alt', { maxLength: 120, compact: true })
      : textField('图片标题', slot.itemPath + '.caption', { maxLength: 40, compact: true });
    var srcAttr = item.src ? ' src="' + esc(item.src) + '"' : '';

    return '<article class="image-slot" data-image-slot="' + slotId + '">' +
      '<div class="image-slot__preview"><img data-slot-img' + srcAttr + ' alt="">' +
      '<span class="image-slot__tag">' + esc(tag) + '</span></div>' +
      '<div class="image-slot__body"><div class="image-slot__title"><h3>' + esc(title) + '</h3>' +
      '<span class="image-slot__source">' + esc(sourceLabel(item.src)) + '</span></div>' +
      '<p class="image-slot__hint">' + esc(hint) + '</p>' +
      '<div class="image-slot__actions">' +
      '<button type="button" class="admin-btn admin-btn--primary admin-btn--small" data-action="upload-image" data-slot="' + slotId + '">更换图片</button>' +
      '<button type="button" class="admin-btn admin-btn--outline admin-btn--small" data-action="pick-library" data-slot="' + slotId + '">演示图库</button>' +
      '<button type="button" class="admin-btn admin-btn--outline admin-btn--small" data-action="restore-image" data-slot="' + slotId + '">恢复默认</button>' +
      '</div>' +
      '<input type="file" accept="image/jpeg,image/png,image/webp" data-file="' + slotId + '" hidden>' +
      fieldHtml + '</div></article>';
  }

  function setSlotImage(slotId, src, alt) {
    var data = slotData(slotId);
    if (!data || !data.item) return false;
    var item = data.item;
    var previousSrc = item.src;
    var previousAlt = item.alt;
    item.src = src;
    item.alt = alt;

    if (!persistNow(true)) {
      item.src = previousSrc;
      item.alt = previousAlt;
      renderPanel();
      setSaveStatus('保存失败：图片未替换，已恢复原图', 'error');
      return false;
    }

    setSaveStatus('图片已保存到本机浏览器 · ' + nowLabel(), 'saved');
    renderPanel();
    return true;
  }

  function restoreImage(slotId) {
    var data = slotData(slotId);
    if (!data) return;
    var ok = setSlotImage(slotId, data.slot.defaultItem.src, data.slot.defaultItem.alt);
    if (ok) showToast('已恢复默认演示图片');
  }

  function dataUrlBytes(dataUrl) {
    var comma = dataUrl.indexOf(',');
    if (comma < 0) return dataUrl.length;
    return Math.round(((dataUrl.length - comma - 1) * 3) / 4);
  }

  function processImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('无法读取图片文件')); };
      reader.onload = function () {
        var image = new Image();
        image.onerror = function () { reject(new Error('无法解码图片')); };
        image.onload = function () {
          try {
            var targetWidth = 1600;
            var targetHeight = 900;
            var canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            var context = canvas.getContext('2d');
            if (!context) { reject(new Error('浏览器不支持图片处理')); return; }

            var sourceWidth = image.naturalWidth || image.width;
            var sourceHeight = image.naturalHeight || image.height;
            if (!sourceWidth || !sourceHeight) { reject(new Error('图片尺寸无效')); return; }

            var sourceRatio = sourceWidth / sourceHeight;
            var targetRatio = targetWidth / targetHeight;
            var cropWidth;
            var cropHeight;
            if (sourceRatio > targetRatio) {
              cropHeight = sourceHeight;
              cropWidth = cropHeight * targetRatio;
            } else {
              cropWidth = sourceWidth;
              cropHeight = cropWidth / targetRatio;
            }
            var sx = (sourceWidth - cropWidth) / 2;
            var sy = (sourceHeight - cropHeight) / 2;

            context.imageSmoothingEnabled = true;
            context.imageSmoothingQuality = 'high';
            context.fillStyle = '#081d38';
            context.fillRect(0, 0, targetWidth, targetHeight);
            context.drawImage(image, sx, sy, cropWidth, cropHeight, 0, 0, targetWidth, targetHeight);

            var qualities = [0.82, 0.72, 0.62, 0.52, 0.42, 0.32];
            var dataUrl = canvas.toDataURL('image/jpeg', qualities[0]);
            for (var i = 1; i < qualities.length && dataUrlBytes(dataUrl) > 520 * 1024; i += 1) {
              dataUrl = canvas.toDataURL('image/jpeg', qualities[i]);
            }
            if (dataUrlBytes(dataUrl) > 900 * 1024) {
              reject(new Error('压缩后图片仍过大'));
              return;
            }
            resolve(dataUrl);
          } catch (error) {
            reject(error);
          }
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function handleUpload(file, slotId) {
    if (!SLOTS[slotId]) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      showToast('仅支持 JPG、PNG、WebP 图片', true);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('图片大小不能超过 10MB，请压缩后重试', true);
      return;
    }

    showToast('正在处理图片并压缩，请稍候…');
    processImage(file).then(function (dataUrl) {
      var ok = setSlotImage(slotId, dataUrl, '管理员上传的演示图片');
      if (ok) showToast('图片已替换并保存到本机浏览器 · 首页会在同一浏览器中同步更新');
    }).catch(function () {
      showToast('图片处理失败：请确认文件是有效的 JPG / PNG / WebP 图片后重试', true);
    });
  }

  /* ------------------------------ 演示图库 ------------------------------ */

  function openLibrary(slotId) {
    if (!libraryModal || !libraryGrid) return;
    var data = slotData(slotId);
    if (!data) return;
    librarySlot = slotId;
    var currentSrc = data.item ? data.item.src : '';
    libraryGrid.innerHTML = store.DEMO_LIBRARY.map(function (item) {
      var isCurrent = item.src === currentSrc;
      return '<button type="button" class="library-item' + (isCurrent ? ' is-current' : '') +
        '" data-library-id="' + esc(item.id) + '"' + (isCurrent ? ' aria-current="true"' : '') + '>' +
        '<img src="' + esc(item.src) + '" alt="' + esc(item.label) + '" loading="lazy">' +
        '<span class="library-item__text"><span class="library-item__label">' + esc(item.label) +
        '</span><span class="library-item__tag">' + esc(item.tag) + '</span></span></button>';
    }).join('');

    if (typeof libraryModal.showModal === 'function') {
      if (!libraryModal.open) libraryModal.showModal();
    } else {
      libraryModal.setAttribute('open', '');
    }
  }

  function closeLibrary() {
    if (!libraryModal) return;
    if (libraryModal.open && typeof libraryModal.close === 'function') libraryModal.close();
    else libraryModal.removeAttribute('open');
    librarySlot = null;
  }

  if (libraryClose) libraryClose.addEventListener('click', closeLibrary);

  if (libraryModal) {
    libraryModal.addEventListener('click', function (event) {
      if (event.target === libraryModal) closeLibrary();
    });
    libraryModal.addEventListener('close', function () {
      librarySlot = null;
    });
  }

  if (libraryGrid) {
    libraryGrid.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-library-id]') : null;
      if (!button || !librarySlot) return;
      var item = store.getLibraryItem(button.getAttribute('data-library-id'));
      if (!item) return;
      var targetSlot = librarySlot;
      var ok = setSlotImage(targetSlot, item.src, item.label + '（演示图片）');
      if (ok) {
        closeLibrary();
        showToast('已使用演示图库图片 · 仅作版式演示，不代表项目实拍');
      }
    });
  }

  /* ------------------------------ 面板注册 ------------------------------ */

  function panelHero() {
    var slots = content.hero.slides.map(function (slide, index) {
      return imageSlotHtml('hero-' + index);
    }).join('');
    var notice = noticeCard('<strong>演示说明：</strong>首屏图片来自 Unsplash 演示图库，不代表项目实拍。上传的图片会压缩后保存在当前浏览器；正式版将上传到对象存储，并按“待核实 / 已核实”管理素材。');
    var gallery = editorSection(
      '首屏图片轮播',
      '四张图片按顺序轮播。可上传本地图片、从演示图库选择，或恢复默认演示图片。建议使用 16:9 横图。',
      '<div class="image-slots">' + slots + '</div>',
      '4 张'
    );
    var fields = editorSection(
      '首屏文字与轮播节奏',
      '这些字段对应首页 Hero 区域，保存后即时生效。主标题分两行设置，标题与简介会显示在首屏左侧。',
      '<div class="field-grid">' +
        textField('标题前导语', 'hero.titlePre', { full: true, maxLength: 80 }) +
        textField('主标题 · 第一行', 'hero.titleLine1', { maxLength: 30, serif: true }) +
        textField('主标题 · 第二行', 'hero.titleLine2', { maxLength: 30, serif: true }) +
        textField('首屏简介', 'hero.lead', { textarea: true, rows: 3, full: true, maxLength: 300 }) +
        textField('媒体说明', 'hero.mediaNote', { full: true, maxLength: 120, hint: '替换为真实项目图片后，可同步更新为实拍说明；未替换时请保留“演示图片 / 非项目实拍”。' }) +
        selectField('自动轮播间隔', 'hero.intervalMs', [
          { value: 4000, label: '4 秒' },
          { value: 5000, label: '5 秒' },
          { value: 6500, label: '6.5 秒（默认）' },
          { value: 8000, label: '8 秒' },
          { value: 10000, label: '10 秒' },
          { value: 12000, label: '12 秒' }
        ], { hint: '控制在 3–15 秒之间；修改后首页会自动按新间隔切换。' }) +
        switchField('自动轮播', 'hero.autoplay', '关闭后首页进入时暂停自动切换，仍可手动切换图片。') +
      '</div>',
      '标题 · 文案 · 节奏'
    );
    return notice + gallery + fields;
  }

  function panelAchievements() {
    var notice = noticeCard('<strong>口径提醒：</strong>初始资料均为待核实。专利相关成果不得预设为授权专利，共青团中央青少年发展课题申报不得写成已立项；请仅在核实后修改状态与说明。');
    var base = editorSection(
      '区块标题与说明',
      '编辑“项目成果”区块的标题和说明。标题支持换行；说明用于解释成果口径与核实状态。',
      '<div class="field-grid">' +
        textField('区块标题', 'achievements.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块说明', 'achievements.desc', { textarea: true, rows: 3, full: true, maxLength: 320 }) +
      '</div>',
      '首页 #achievements'
    );

    var cards = content.stats.map(function (item, index) {
      var current = String(item.value === null || item.value === undefined ? 0 : item.value) + (item.unit || '');
      return editorCard(
        pad2(index + 1),
        item.label || ('成果 ' + pad2(index + 1)),
        current,
        '<div class="field-grid">' +
          numberField('数值', 'stats.' + index + '.value', { min: 0, max: 999, hint: '首页以两位数展示个位数（如 01）。' }) +
          textField('单位', 'stats.' + index + '.unit', { maxLength: 4 }) +
          textField('指标名称', 'stats.' + index + '.label', { maxLength: 32 }) +
          textField('成果状态', 'stats.' + index + '.status', { maxLength: 24, hint: '必须可核实；例如“待核实”“申报阶段 · 待核实”。' }) +
          textField('口径说明', 'stats.' + index + '.note', { textarea: true, rows: 2, full: true, maxLength: 160, hint: '建议注明该数据的状态边界与核实口径。' }) +
        '</div>'
      );
    }).join('');

    var stats = editorSection(
      '四项初始成果数据',
      '对应首页成果数据板的四项指标。数值、单位、指标名称、状态与口径说明均可编辑；请谨慎修改并保持真实性。',
      '<div class="editor-list">' + cards + '</div>',
      '4 项'
    );
    return notice + base + stats;
  }

  function panelAbout() {
    var fields = editorSection(
      '区块标题与说明',
      '编辑“项目概述”的标题、导语、正文。正文用于承接研究背景与项目定位。',
      '<div class="field-grid">' +
        textField('区块标题', 'about.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块说明', 'about.desc', { textarea: true, rows: 2, full: true, maxLength: 320 }) +
        textField('项目导语', 'about.lead', { textarea: true, rows: 3, full: true, maxLength: 300 }) +
        textField('正文', 'about.body', { textarea: true, rows: 4, full: true, maxLength: 600, hint: '支持换行；首页以段落形式展示。' }) +
      '</div>',
      '首页 #about'
    );

    var cards = content.about.pillars.map(function (pillar, index) {
      return editorCard(
        pad2(index + 1),
        pillar.title || ('研究支柱 ' + (index + 1)),
        '',
        '<div class="field-grid">' +
          textField('支柱标题', 'about.pillars.' + index + '.title', { full: true, maxLength: 24 }) +
          textField('支柱说明', 'about.pillars.' + index + '.text', { textarea: true, rows: 2, full: true, maxLength: 160 }) +
        '</div>'
      );
    }).join('');

    return fields + editorSection(
      '三个研究支柱',
      '对应首页“项目概述”右侧的三项支柱：使用行为、影响机制、协同治理。',
      '<div class="editor-list">' + cards + '</div>',
      '3 项'
    );
  }

  function panelQuestions() {
    var fields = editorSection(
      '区块标题与导语',
      '编辑“核心研究问题”的标题和导语。标题支持换行，导语用于说明三个问题之间的逻辑。',
      '<div class="field-grid">' +
        textField('区块标题', 'questions.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块导语', 'questions.intro', { textarea: true, rows: 3, full: true, maxLength: 260 }) +
      '</div>',
      '首页 #questions'
    );

    var cards = content.questions.items.map(function (item, index) {
      return editorCard(
        pad2(index + 1),
        '研究问题 ' + pad2(index + 1),
        '',
        '<div class="field-grid">' +
          textField('问题标题', 'questions.items.' + index + '.title', { textarea: true, rows: 2, full: true, maxLength: 120 }) +
          textField('问题说明', 'questions.items.' + index + '.text', { textarea: true, rows: 3, full: true, maxLength: 280 }) +
        '</div>'
      );
    }).join('');

    return fields + editorSection(
      '三个核心研究问题',
      '对应首页“核心研究问题”列表。问题标题与说明会按顺序展示。',
      '<div class="editor-list">' + cards + '</div>',
      '3 项'
    );
  }

  function panelTimeline() {
    var fields = editorSection(
      '区块标题与说明',
      '编辑“建设历程”的标题与说明。标题支持换行。',
      '<div class="field-grid">' +
        textField('区块标题', 'timeline.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块说明', 'timeline.desc', { textarea: true, rows: 3, full: true, maxLength: 340 }) +
      '</div>',
      '首页 #timeline'
    );

    var cards = content.timeline.stages.map(function (stage, index) {
      return editorCard(
        '阶段 ' + (index + 1),
        stage.title || '未命名阶段',
        (stage.phase || '') + ' · ' + (stage.time || ''),
        '<div class="field-grid">' +
          textField('阶段标签', 'timeline.stages.' + index + '.phase', { maxLength: 12 }) +
          textField('时间（未核实可保留说明）', 'timeline.stages.' + index + '.time', { maxLength: 30 }) +
          textField('阶段标题', 'timeline.stages.' + index + '.title', { full: true, maxLength: 40 }) +
          textField('阶段介绍', 'timeline.stages.' + index + '.desc', { textarea: true, rows: 3, full: true, maxLength: 320 }) +
          textField('阶段成果（每行一条）', 'timeline.stages.' + index + '.outcomes', { textarea: true, rows: 4, full: true, maxLength: 500, lines: true, hint: '每一行会显示为首页时间轴中的一条要点。' }) +
        '</div>'
      );
    }).join('');

    return fields + editorSection(
      '四个建设阶段',
      '对应首页“建设历程”时间轴，阶段顺序与下方保持一致。正式版将支持增删、拖拽排序，以及阶段图片、视频与相关文件的上传。',
      '<div class="editor-list">' + cards + '</div>',
      '4 个阶段'
    );
  }

  function panelVideo() {
    var fields = editorSection(
      '区块标题与说明',
      '编辑首页“项目视频”区块的标题与说明。标题支持换行。',
      '<div class="field-grid">' +
        textField('区块标题', 'video.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块说明', 'video.desc', { textarea: true, rows: 3, full: true, maxLength: 400 }) +
      '</div>',
      '首页 #video'
    );
    var placeholder = placeholderPanel(
      '视频管理将在正式后台中提供',
      '演示版只开放本区块标题与说明的编辑。真实视频上传、封面设置、分类排序与 HTML5 播放留待正式后台阶段实现；首页目前保持空状态，不展示虚假视频或占位播放。',
      ['视频上传与替换（MP4 / WebM，大小与格式校验）', '视频封面设置与分类', '视频排序、显隐与发布状态', 'HTML5 播放器与授权外链嵌入']
    );
    return noticeCard('<strong>当前为空状态：</strong>首页“项目视频”区块仅展示预留位说明，没有 <code>&lt;video&gt;</code> 元素，也没有不可用的播放按钮。') +
      fields + placeholder;
  }

  function panelTeam() {
    var notice = noticeCard('<strong>真实性提示：</strong>团队档案当前为占位文字；三张“调研掠影”为 Unsplash 演示图片，不代表真实成员或活动。正式成员姓名、照片与分工需核实后再录入，未成年成员信息需取得监护人同意。');
    var base = editorSection(
      '区块标题与说明',
      '编辑“团队风采”区块的标题与说明。',
      '<div class="field-grid">' +
        textField('区块标题', 'team.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块说明', 'team.desc', { textarea: true, rows: 3, full: true, maxLength: 340 }) +
      '</div>',
      '首页 #team'
    );

    var dossierCards = content.team.dossiers.map(function (dossier, index) {
      return editorCard(
        pad2(index + 1),
        dossier.title || ('团队档案 ' + pad2(index + 1)),
        '',
        '<div class="field-grid">' +
          textField('档案名称', 'team.dossiers.' + index + '.title', { full: true, maxLength: 24 }) +
          textField('说明 / 分工', 'team.dossiers.' + index + '.text', { textarea: true, rows: 2, full: true, maxLength: 180 }) +
        '</div>'
      );
    }).join('');

    var gallerySlots = content.team.gallery.map(function (item, index) {
      return imageSlotHtml('team-' + index);
    }).join('');

    return notice + base +
      editorSection(
        '四个团队档案位',
        '对应首页四张档案卡（指导教师、项目负责人、核心成员、团队活动）。当前均为“待录入”状态，不代表真实成员信息。正式版将支持成员姓名、照片、分工、排序与增删。',
        '<div class="editor-list">' + dossierCards + '</div>',
        '4 项'
      ) +
      editorSection(
        '调研掠影图片',
        '三张图片对应首页“调研掠影”。当前为 Unsplash 演示图片，不代表真实团队活动；上传的图片仅保存在当前浏览器。图片标题会显示在首页图片下方。',
        '<div class="image-slots image-slots--three">' + gallerySlots + '</div>',
        '3 张'
      );
  }

  function panelLetters() {
    var fields = editorSection(
      '区块标题与说明',
      '编辑首页“手写信”区块的标题与说明。标题支持换行。',
      '<div class="field-grid">' +
        textField('区块标题', 'letters.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块说明', 'letters.desc', { textarea: true, rows: 3, full: true, maxLength: 340 }) +
      '</div>',
      '首页 #letters'
    );
    var placeholder = placeholderPanel(
      '手写信扫描件与授权流程将在正式后台中提供',
      '当前首页“手写信”区块保留三处扫描件预留位，不编造写信人、信件内容或署名。正式版只在授权确认后发布扫描件与转录内容。',
      ['手写信扫描件上传与替换', '写信人、关系、日期与标题录入', '公开授权状态（待确认 / 已确认）', '脱敏标记与未成年个人信息审查']
    );
    return noticeCard('<strong>真实性提示：</strong>请勿上传尚未获得公开授权的手写信，也不要编造写信人或信件内容。') +
      fields + placeholder;
  }

  function panelUpdates() {
    var fields = editorSection(
      '区块标题与导语',
      '编辑“项目动态”的标题和导语。标题支持换行。',
      '<div class="field-grid">' +
        textField('区块标题', 'updates.title', { textarea: true, rows: 2, full: true, serif: true, maxLength: 80 }) +
        textField('区块导语', 'updates.intro', { textarea: true, rows: 2, full: true, maxLength: 260 }) +
      '</div>',
      '首页 #updates'
    );

    var cards = content.updates.items.map(function (item, index) {
      return editorCard(
        pad2(index + 1),
        item.title || ('项目动态 ' + pad2(index + 1)),
        item.cat || '',
        '<div class="field-grid">' +
          textField('分类', 'updates.items.' + index + '.cat', { maxLength: 12 }) +
          textField('时间 / 状态', 'updates.items.' + index + '.time', { maxLength: 30 }) +
          textField('动态标题', 'updates.items.' + index + '.title', { full: true, maxLength: 100 }) +
          textField('动态正文', 'updates.items.' + index + '.text', { textarea: true, rows: 3, full: true, maxLength: 400 }) +
        '</div>'
      );
    }).join('');

    return fields + editorSection(
      '三条项目动态',
      '对应首页“项目动态”列表。仅记录可公开的项目进展信息；不得写入未经核实的成果、获奖或成员信息。',
      '<div class="editor-list">' + cards + '</div>',
      '3 条'
    );
  }

  function panelContact() {
    var notice = noticeCard('<strong>说明：</strong>页脚内容会立即生效；“关于项目”独立页面尚未实现，信息与联系方式目前只在页脚占位展示。所有联系方式须由项目组核实后填写，不得编造。');
    var fields = editorSection(
      '页脚与联系信息',
      '编辑首页页脚中的项目说明与联系信息占位。独立“关于项目”页面和后台联系方式管理将在后续阶段实现。',
      '<div class="field-grid">' +
        textField('页脚项目说明', 'contact.footerDesc', { textarea: true, rows: 3, full: true, maxLength: 400 }) +
        textField('项目信息占位', 'contact.infoText', { textarea: true, rows: 2, full: true, maxLength: 300, hint: '页脚“项目信息”栏的说明；正式“关于项目”页将沿用该字段。' }) +
        textField('联系方式', 'contact.contactText', { full: true, maxLength: 200, hint: '例如邮箱、办公地址或联系电话；未确认时保留“待项目组提供”。' }) +
      '</div>',
      '首页 #contact'
    );
    return notice + fields;
  }

  var PANEL_BODIES = {
    hero: panelHero,
    achievements: panelAchievements,
    about: panelAbout,
    questions: panelQuestions,
    timeline: panelTimeline,
    video: panelVideo,
    team: panelTeam,
    letters: panelLetters,
    updates: panelUpdates,
    contact: panelContact
  };

  function getPanel(id) {
    var found = null;
    PANELS.forEach(function (panel) {
      if (panel.id === id) found = panel;
    });
    return found || PANELS[0];
  }

  /* ------------------------------ 渲染 ------------------------------ */

  function persistenceNotice() {
    var messages = [];
    if (window.location.protocol === 'file:') {
      messages.push('<strong>建议通过本地 HTTP 服务访问：</strong>当前页面以 <code>file://</code> 打开，首页与后台可能无法共享修改。请在 <code>prototype</code> 目录运行 <code>python -m http.server 8080</code>，再访问 <code>http://localhost:8080/admin/</code>。');
    }
    if (!store.isPersistent()) {
      messages.push('<strong>本机存储不可用：</strong>浏览器禁止或无法写入 localStorage，修改只在当前页面内生效，刷新后可能丢失。请关闭无痕模式或检查浏览器存储空间。');
    }
    if (!messages.length) return '';
    return '<div class="admin-alert" role="note">' + messages.join('<br>') + '</div>';
  }

  function renderNav() {
    if (!adminNav) return;
    adminNav.innerHTML = PANELS.map(function (panel) {
      var active = panel.id === activePanel;
      return '<button type="button" class="side-nav__item' + (active ? ' is-active' : '') +
        '" data-panel="' + esc(panel.id) + '"' + (active ? ' aria-current="true"' : '') + '>' +
        '<span class="side-nav__no">' + esc(panel.no) + '</span>' +
        '<span class="side-nav__body"><span class="side-nav__label">' + esc(panel.label) +
        '</span><span class="side-nav__anchor">#' + esc(panel.anchor) + '</span></span>' +
        '<span class="side-nav__arrow" aria-hidden="true">→</span></button>';
    }).join('');
  }

  function renderPanel() {
    if (!adminMain) return;
    var panel = getPanel(activePanel);
    var body = PANEL_BODIES[panel.id] ? PANEL_BODIES[panel.id]() : '';
    adminMain.innerHTML =
      '<div class="admin-panel-head"><div class="admin-panel-head__main">' +
      '<span class="admin-eyebrow">' + esc(panel.no + ' / ' + panel.label + ' · #' + panel.anchor) + '</span>' +
      '<h1>' + esc(panel.label) + '</h1><p>' + esc(panel.desc) + '</p></div>' +
      '<div class="admin-panel-head__actions">' +
      '<a class="admin-btn admin-btn--outline" href="../home/index.html#' + esc(panel.anchor) + '" target="_blank" rel="noopener">在首页查看此板块 ↗</a>' +
      '</div></div>' +
      persistenceNotice() + body;
  }

  /* ------------------------------ 事件绑定 ------------------------------ */

  if (adminNav) {
    adminNav.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-panel]') : null;
      if (!button || !adminNav.contains(button)) return;
      var panelId = button.getAttribute('data-panel');
      if (!panelId) return;
      activePanel = panelId;
      renderNav();
      renderPanel();
      window.scrollTo(0, 0);
      if (adminMain) {
        try {
          adminMain.focus({ preventScroll: true });
        } catch (error) {
          adminMain.focus();
        }
      }
    });
  }

  var saveNowButton = byId('save-now');
  if (saveNowButton) {
    saveNowButton.addEventListener('click', function () {
      persistNow(false);
    });
  }

  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', function () {
      if (!sessionActive) return;
      if (!resetArmed) {
        resetArmed = true;
        resetAllBtn.textContent = '再次点击确认恢复';
        resetAllBtn.classList.add('is-armed');
        if (resetArmTimer) clearTimeout(resetArmTimer);
        resetArmTimer = setTimeout(disarmReset, 4000);
        return;
      }

      disarmReset();
      content = store.getDefault();
      var saved = persistNow(true);
      renderNav();
      renderPanel();
      if (saved) {
        showToast('已恢复全部默认演示内容（图片、文字与成果数据）');
      } else {
        content = store.load();
        renderNav();
        renderPanel();
      }
    });
  }

  if (adminMain) {
    adminMain.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-action]') : null;
      if (!button || !adminMain.contains(button)) return;
      var action = button.getAttribute('data-action');
      var slotId = button.getAttribute('data-slot');
      if (action === 'upload-image') {
        var input = adminMain.querySelector('input[type="file"][data-file="' + slotId + '"]');
        if (input) input.click();
      } else if (action === 'pick-library') {
        openLibrary(slotId);
      } else if (action === 'restore-image') {
        restoreImage(slotId);
      }
    });

    adminMain.addEventListener('input', function (event) {
      var target = event.target;
      if (!target || !target.getAttribute) return;
      var path = target.getAttribute('data-path');
      if (!path) return;

      var value;
      if (target.type === 'checkbox') {
        value = target.checked;
      } else if (target.getAttribute('data-lines') === '1') {
        value = splitLines(target.value);
      } else if (target.type === 'number' || target.getAttribute('data-number') === '1') {
        var number = Number(target.value);
        if (!isFinite(number)) number = 0;
        number = Math.floor(number);
        number = Math.max(0, number);
        if (path === 'hero.intervalMs') number = Math.min(15000, Math.max(3000, number));
        if (/^stats\.[0-9]+\.value$/.test(path)) number = Math.min(999, number);
        value = number;
      } else {
        value = target.value;
      }

      store.setByPath(content, path, value);
      markPendingSave();
    });

    adminMain.addEventListener('change', function (event) {
      var target = event.target;
      if (!target || !target.matches) return;
      if (!target.matches('input[type="file"][data-file]')) return;
      var slotId = target.getAttribute('data-file');
      var files = target.files;
      var file = files && files[0];
      target.value = '';
      if (file) handleUpload(file, slotId);
    });
  }

  window.addEventListener('beforeunload', function () {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
      persistNow(true);
    }
  });

  window.addEventListener('storage', function (event) {
    if (!sessionActive) return;
    if (event.key !== store.STORAGE_KEY && event.key !== null) return;
    content = store.load();
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    renderNav();
    renderPanel();
    setSaveStatus('已同步其他标签页的内容 · ' + nowLabel(), 'saved');
  });

  /* ------------------------------ 启动 ------------------------------ */

  if (readSession()) {
    enterDashboard();
  } else {
    showLogin();
  }
})();
