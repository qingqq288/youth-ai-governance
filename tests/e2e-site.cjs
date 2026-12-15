const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const PROJ = path.resolve(__dirname, '..');
const ROOT = path.dirname(PROJ);
const OUT = path.join(PROJ, 'docs', 'screenshots', 'site');
const RESULT_FILE = path.join(PROJ, 'tests', 'e2e-site-result.json');
fs.mkdirSync(OUT, { recursive: true });

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const USER = process.env.ADMIN_USERNAME || 'admin';
const PASS = process.env.ADMIN_PASSWORD || 'Youth@2026!';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail: detail === undefined || detail === null ? '' : String(detail) });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  [' + detail + ']' : ''}`);
}
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function watch(page, errors) {
  page.on('pageerror', (err) => errors.push({ type: 'pageerror', url: page.url(), text: String(err) }));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push({ type: 'console', url: page.url(), text: msg.text() });
  });
  page.on('response', (res) => {
    if (res.status() >= 500) errors.push({ type: 'http', url: res.url(), text: String(res.status()) });
  });
}

async function overflow(page) {
  return page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth);
}
async function scrollThrough(page) {
  await page.evaluate(async () => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const step = Math.max(360, Math.floor(window.innerHeight * 0.7));
    const max = document.documentElement.scrollHeight;
    for (let y = 0; y <= max; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  });
  await sleep(350);
}
async function waitToast(page, text, timeout = 15000) {
  await page.waitForFunction((t) => {
    const el = document.querySelector('.adm-toast.is-visible');
    return el && el.textContent.includes(t);
  }, text, { timeout });
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN' });
  const page = await ctx.newPage();
  watch(page, errors);

  /* ------------------------------ HOME ------------------------------ */
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.hero-slide.is-active img');
  await sleep(800);
  check('首页标题', (await page.title()).includes('项目数字展厅'), await page.title());
  const h1 = await page.locator('h1').first().innerText();
  check('首页 H1 包含项目名称', h1.includes('多主体协同') && h1.includes('治理机制研究'), h1.replace(/\s+/g, ' '));
  check('桌面导航 7 项', (await page.locator('.main-nav a').count()) === 7);
  check('首页轮播 4 张', (await page.locator('.hero-slide').count()) === 4);
  check('团队掠影 3 张', (await page.locator('.team-shot').count()) === 3);
  for (const id of ['top', 'achievements', 'about', 'questions', 'timeline', 'video', 'team', 'letters', 'updates', 'contact']) {
    check(`首页区块 #${id} 存在`, (await page.locator(`#${id}`).count()) === 1);
  }
  check('管理员入口链接 2 个', (await page.locator('a[href="/admin"]').count()) === 2, await page.locator('a[href="/admin"]').count());
  await page.screenshot({ path: path.join(OUT, 'home-1440-hero.png') });
  await scrollThrough(page);
  const hiddenReveal = await page.locator('.reveal:not(.is-visible)').count();
  check('首页 reveal 全部显示', hiddenReveal === 0, `hidden=${hiddenReveal}`);
  const homeOverflow = await overflow(page);
  check('首页 1440 无横向溢出', homeOverflow <= 1, `overflow=${homeOverflow}`);
  const brokenHome = await page.evaluate(() => Array.from(document.images).filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src).slice(0, 5));
  check('首页图片全部加载', brokenHome.length === 0, brokenHome.join(', '));
  check('首页默认无视频播放器（空状态）', (await page.locator('video').count()) === 0, await page.locator('video').count());
  await page.screenshot({ path: path.join(OUT, 'home-1440-full.png'), fullPage: true });

  /* --------------------------- PUBLIC PAGES -------------------------- */
  const publicPages = [
    { path: '/timeline', name: 'timeline', file: 'timeline-1440-full.png' },
    { path: '/research', name: 'research', file: 'research-1440-full.png' },
    { path: '/team', name: 'team', file: 'team-1440-full.png' },
    { path: '/achievements', name: 'achievements', file: 'achievements-1440-full.png' },
    { path: '/media', name: 'media', file: 'media-1440-full.png' },
    { path: '/about', name: 'about', file: 'about-1440-full.png' },
  ];
  for (const item of publicPages) {
    await page.goto(BASE + item.path, { waitUntil: 'networkidle' });
    await sleep(400);
    check(`${item.name} 页面标题存在`, (await page.locator('h1').count()) >= 1);
    await scrollThrough(page);
    const ov = await overflow(page);
    check(`${item.name} 1440 无横向溢出`, ov <= 1, `overflow=${ov}`);
    const broken = await page.evaluate(() => Array.from(document.images).filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src).slice(0, 5));
    check(`${item.name} 图片全部加载`, broken.length === 0, broken.join(', '));
    const active = await page.locator('.main-nav a.is-active').count();
    check(`${item.name} 导航高亮存在`, active === 1, `active=${active}`);
    await page.screenshot({ path: path.join(OUT, item.file), fullPage: true });
  }

  // Timeline nodes
  await page.goto(BASE + '/timeline', { waitUntil: 'networkidle' });
  check('历程页 4 个节点', (await page.locator('.tl-node').count()) === 4, await page.locator('.tl-node').count());

  // Research tabs interaction
  await page.goto(BASE + '/research', { waitUntil: 'networkidle' });
  const tabCount = await page.locator('.research-tab').count();
  check('研究体系 8 个模块', tabCount === 8, tabCount);
  if (tabCount > 1) {
    const before = await page.locator('.research-panel h2').first().innerText();
    await page.locator('.research-tab').nth(1).click();
    await sleep(300);
    const after = await page.locator('.research-panel h2').first().innerText();
    check('研究体系 Tab 切换生效', before !== after, `${before} -> ${after}`);
  }

  // Team counts
  await page.goto(BASE + '/team', { waitUntil: 'networkidle' });
  check('团队页 4 个档案位', (await page.locator('.member-card').count()) === 4, await page.locator('.member-card').count());
  check('团队页 3 张掠影', (await page.locator('.team-shot').count()) === 3, await page.locator('.team-shot').count());

  // Achievements list + detail
  await page.goto(BASE + '/achievements', { waitUntil: 'networkidle' });
  check('成果页 4 条初始成果', (await page.locator('.ach-card').count()) === 4, await page.locator('.ach-card').count());
  await page.locator('.ach-card a').first().click();
  await page.waitForURL(/\/achievements\/\d+$/);
  await page.waitForSelector('.ach-detail-grid');
  check('成果详情页加载', (await page.locator('.ach-detail-grid').count()) === 1);
  await page.goBack({ waitUntil: 'networkidle' });

  // Media gallery + lightbox
  await page.goto(BASE + '/media', { waitUntil: 'networkidle' });
  const thumbs = await page.locator('.media-thumb').count();
  check('媒体中心缩略图 ≥ 16', thumbs >= 16, thumbs);
  await page.locator('.media-stage img').click();
  await page.waitForSelector('.lightbox');
  check('媒体中心灯箱打开', (await page.locator('.lightbox').count()) === 1);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('.lightbox'));
  check('媒体中心灯箱 Esc 关闭', (await page.locator('.lightbox').count()) === 0);

  // About contact
  await page.goto(BASE + '/about', { waitUntil: 'networkidle' });
  check('关于页联系卡存在', (await page.locator('.contact-card').count()) === 1);

  /* --------------------------- MOBILE HOME --------------------------- */
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'zh-CN' });
  const mobile = await mctx.newPage();
  watch(mobile, errors);
  await mobile.goto(BASE + '/', { waitUntil: 'networkidle' });
  await mobile.waitForSelector('.hero-slide.is-active img');
  await sleep(400);
  await scrollThrough(mobile);
  const mov = await overflow(mobile);
  check('首页 390 无横向溢出', mov <= 1, `overflow=${mov}`);
  await mobile.screenshot({ path: path.join(OUT, 'home-390-full.png'), fullPage: true });
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await mobile.locator('.menu-toggle').click();
  await mobile.waitForSelector('.mobile-menu.is-open');
  check('移动菜单打开', (await mobile.locator('.menu-toggle').getAttribute('aria-expanded')) === 'true');
  await mobile.locator('.mobile-menu a[href="/about"]').click();
  await mobile.waitForURL('**/about');
  check('移动菜单跳转到关于页', mobile.url().endsWith('/about'));

  /* --------------------------- ADMIN LOGIN --------------------------- */
  const actx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN' });
  const admin = await actx.newPage();
  watch(admin, errors);
  await admin.goto(BASE + '/admin', { waitUntil: 'networkidle' });
  await admin.waitForURL('**/admin/login', { timeout: 15000 });
  check('未登录访问 /admin 跳转登录页', admin.url().endsWith('/admin/login'));
  await admin.waitForSelector('#adm-user');
  await admin.screenshot({ path: path.join(OUT, 'admin-login.png') });

  await admin.fill('#adm-user', USER);
  await admin.fill('#adm-pass', 'wrong-password');
  await admin.locator('button[type="submit"]').click();
  await admin.waitForSelector('.adm-login__error');
  check('错误密码登录被拒绝', /不正确|失败/.test(await admin.locator('.adm-login__error').innerText()), await admin.locator('.adm-login__error').innerText());
  await admin.fill('#adm-pass', PASS);
  await admin.locator('button[type="submit"]').click();
  await admin.waitForURL('**/admin', { timeout: 15000 });
  await admin.waitForSelector('.adm-shell');
  await admin.bringToFront();
  // Remove leftovers from earlier interrupted runs so the run is repeatable.
  await admin.evaluate(async () => {
    for (const entity of ['achievements', 'media']) {
      const data = await (await fetch(`/api/admin/${entity}`)).json();
      for (const row of (data.rows || []).filter((item) => String(item.title || '').startsWith('自动化测试'))) {
        const res = await fetch(`/api/admin/${entity}/${row.id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error(`pre-clean ${entity}/${row.id}: ${res.status} ${await res.text()}`);
      }
    }
  });
  await admin.reload({ waitUntil: 'networkidle' });
  await admin.waitForSelector('.adm-shell');
  await admin.waitForSelector('.adm-kpi');
  await admin.waitForFunction(() => {
    const el = document.querySelector('.adm-kpi__value');
    return el && el.textContent.trim() !== '—';
  }, undefined, { timeout: 15000 });
  check('管理员登录成功', (await admin.locator('.adm-shell').count()) === 1);
  check('仪表盘 4 个 KPI', (await admin.locator('.adm-kpi').count()) === 4, await admin.locator('.adm-kpi').count());
  const kpiValues = await admin.locator('.adm-kpi__value').allInnerTexts();
  check('仪表盘 KPI 数值正确', kpiValues[0] === '4' && kpiValues[1] === '4' && kpiValues[2] === '4' && kpiValues[3] === '16', kpiValues.join(' / '));
  check('后台导航 14 项', (await admin.locator('.adm-nav__item').count()) === 14, await admin.locator('.adm-nav__item').count());
  await sleep(3600);
  await admin.screenshot({ path: path.join(OUT, 'admin-dashboard.png') });

  const nav = (label) => admin.locator(`.adm-nav__item:has(span:text-is("${label}"))`);

  /* ------------------------ ACHIEVEMENTS CRUD ------------------------ */
  await nav('项目成果').click();
  await admin.waitForSelector('.adm-page-head h1');
  await admin.waitForFunction(() => document.querySelector('.adm-page-head h1')?.textContent.trim() === '项目成果');
  await admin.waitForSelector('.adm-row');
  const achRowsBefore = await admin.locator('.adm-row').count();
  check('后台成果列表 4 条', achRowsBefore === 4, achRowsBefore);
  await admin.locator('button', { hasText: '新增成果' }).click();
  await admin.waitForSelector('.adm-modal[role="presentation"] .adm-modal__panel');
  await admin.fill('#achievements-title', '自动化测试成果（待删除）');
  await admin.selectOption('#achievements-category', { label: '专利' });
  await admin.fill('#achievements-summary', '自动化测试简介，用于验证后台新增与公开页联动。');
  await admin.fill('#achievements-description', '自动化测试详细介绍第一行\n第二行');
  await admin.fill('#achievements-date_label', '2026-12');
  await admin.fill('#achievements-status_label', '测试状态 · 待核实');
  await admin.locator('.adm-modal button[type="submit"]').click();
  await waitToast(admin, '已新增成果');
  await admin.waitForFunction(() => !document.querySelector('.adm-modal'));
  await admin.waitForSelector('.adm-row:has-text("自动化测试成果（待删除）")');
  check('新增成果成功', (await admin.locator('.adm-row').count()) === achRowsBefore + 1, await admin.locator('.adm-row').count());

  // Public page reflects new achievement
  const pubCheck = await actx.newPage();
  watch(pubCheck, errors);
  await pubCheck.goto(BASE + '/achievements', { waitUntil: 'networkidle' });
  check('公开成果页出现新增成果', (await pubCheck.locator('.ach-card', { hasText: '自动化测试成果（待删除）' }).count()) === 1);
  await pubCheck.close();
  await admin.bringToFront();

  // Edit
  let createdRow = admin.locator('.adm-row:has-text("自动化测试成果（待删除）")');
  await createdRow.getByRole('button', { name: '编辑' }).click();
  await admin.waitForSelector('.adm-modal');
  await admin.fill('#achievements-title', '自动化测试成果（已编辑）');
  await admin.locator('.adm-modal button[type="submit"]').click();
  await waitToast(admin, '成果已保存');
  await admin.waitForFunction(() => !document.querySelector('.adm-modal'));
  await admin.waitForSelector('.adm-row:has-text("自动化测试成果（已编辑）")');
  check('编辑成果成功', true);
  createdRow = admin.locator('.adm-row:has-text("自动化测试成果（已编辑）")');

  // Reorder up then delete (deleting leaves original order)
  await createdRow.getByRole('button', { name: '上移' }).click();
  await waitToast(admin, '显示顺序已更新');
  await sleep(300);
  const titlesAfterMove = await admin.locator('.adm-row__title').allInnerTexts();
  check('成果上移排序生效', titlesAfterMove.indexOf('自动化测试成果（已编辑）') === 3, titlesAfterMove.join(' | '));
  await admin.screenshot({ path: path.join(OUT, 'admin-achievements.png') });
  admin.once('dialog', (d) => d.accept());
  createdRow.getByRole('button', { name: '删除' }).click();
  await waitToast(admin, '成果已删除');
  await admin.waitForFunction(() => !document.body.textContent.includes('自动化测试成果（已编辑）'));
  check('删除成果成功', (await admin.locator('.adm-row').count()) === 4, await admin.locator('.adm-row').count());

  /* ---------------------------- MEDIA UPLOAD ------------------------- */
  await nav('媒体库').click();
  await admin.waitForFunction(() => document.querySelector('.adm-page-head h1')?.textContent.trim() === '媒体库');
  await admin.waitForSelector('.adm-media-card');

  // image upload
  await admin.fill('#media-title', '自动化测试图片');
  await admin.fill('#media-alt', '自动化测试图片说明');
  await admin.setInputFiles('#media-file', path.join(PROJ, 'seed-assets', 'library-01.jpg'));
  await admin.locator('button[type="submit"]', { hasText: '上传并保存' }).click();
  await waitToast(admin, '已上传：自动化测试图片');
  await admin.waitForSelector('.adm-media-card:has-text("自动化测试图片")');
  check('上传图片成功', true);

  // video upload via MediaRecorder blob
  const videoResult = await admin.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 180;
    const c = canvas.getContext('2d');
    const stream = canvas.captureStream(20);
    let rec;
    try { rec = new MediaRecorder(stream, { mimeType: 'video/webm' }); } catch { rec = new MediaRecorder(stream); }
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    rec.start();
    let n = 0;
    const timer = setInterval(() => {
      c.fillStyle = n % 2 ? '#1f7ae0' : '#061528';
      c.fillRect(0, 0, 320, 180);
      c.fillStyle = '#ffffff';
      c.font = '20px sans-serif';
      c.fillText('DEMO ' + n, 20, 100);
      n += 1;
    }, 60);
    await new Promise((r) => setTimeout(r, 800));
    await new Promise((resolve) => { rec.onstop = resolve; rec.stop(); });
    clearInterval(timer);
    const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return { b64: btoa(bin), type: blob.type, size: blob.size, name: 'test-video.webm' };
  });
  check('浏览器可生成测试视频', videoResult.size > 100, `${videoResult.type} ${videoResult.size}`);
  await admin.selectOption('#media-kind', 'video');
  await admin.fill('#media-title', '自动化测试视频');
  await admin.setInputFiles('#media-file', { name: videoResult.name, mimeType: videoResult.type, buffer: Buffer.from(videoResult.b64, 'base64') });
  await admin.locator('button[type="submit"]', { hasText: '上传并保存' }).click();
  await waitToast(admin, '已上传：自动化测试视频');
  await admin.waitForSelector('.adm-media-card:has-text("自动化测试视频")');
  check('上传视频成功', true);

  // file upload (PDF)
  await admin.selectOption('#media-kind', 'file');
  await admin.fill('#media-title', '自动化测试文件');
  await admin.setInputFiles('#media-file', {
    name: 'test.pdf', mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n', 'utf8'),
  });
  await admin.locator('button[type="submit"]', { hasText: '上传并保存' }).click();
  await waitToast(admin, '已上传：自动化测试文件');
  await admin.waitForSelector('.adm-media-card:has-text("自动化测试文件")');
  check('上传文件成功', true);
  await admin.screenshot({ path: path.join(OUT, 'admin-media.png') });

  const mediaRows = await admin.evaluate(async () => (await (await fetch('/api/admin/media')).json()).rows);
  const upImage = mediaRows.find((m) => m.title === '自动化测试图片');
  const upVideo = mediaRows.find((m) => m.title === '自动化测试视频');
  const upFile = mediaRows.find((m) => m.title === '自动化测试文件');
  check('媒体记录写入数据库', upImage && upVideo && upFile, `${upImage?.id}/${upVideo?.id}/${upFile?.id}`);
  check('图片已重编码为 JPEG 并生成缩略图', upImage?.filename?.startsWith('img-') && upImage?.thumb, `${upImage?.filename} / ${upImage?.thumb}`);
  check('视频存储在 uploads', upVideo?.filename?.startsWith('vid-') && upVideo?.filename.endsWith('.webm'), upVideo?.filename);
  check('文件存储在 uploads', upFile?.filename?.startsWith('file-') && upFile?.filename.endsWith('.pdf'), upFile?.filename);

  // Public media page reflects uploaded video and file
  const pubMedia = await actx.newPage();
  watch(pubMedia, errors);
  await pubMedia.goto(BASE + '/media', { waitUntil: 'networkidle' });
  check('公开媒体页显示上传的视频', (await pubMedia.locator('.video-entry').count()) === 1, await pubMedia.locator('.video-entry').count());
  check('公开媒体页显示上传的文件', (await pubMedia.locator('.file-row', { hasText: '自动化测试文件' }).count()) === 1);
  await pubMedia.close();
  await admin.bringToFront();

  /* --------------------------- HERO EDIT ----------------------------- */
  await nav('首屏轮播').click();
  await admin.waitForFunction(() => document.querySelector('.adm-page-head h1')?.textContent.trim() === '首屏轮播');
  await admin.waitForSelector('.adm-row');
  check('首屏轮播 4 条', (await admin.locator('.adm-row').count()) === 4, await admin.locator('.adm-row').count());
  await admin.screenshot({ path: path.join(OUT, 'admin-hero.png') });
  await admin.locator('.adm-row').first().getByRole('button', { name: '编辑' }).click();
  await admin.waitForSelector('.adm-modal');
  await admin.selectOption('#hero-media_id', String(upImage.id));
  await admin.locator('.adm-modal button[type="submit"]').click();
  await waitToast(admin, '轮播图已保存');
  await admin.waitForFunction(() => !document.querySelector('.adm-modal'));
  await sleep(300);
  const heroAfter = await admin.evaluate(async () => (await (await fetch('/api/admin/hero')).json()).rows);
  check('后台 hero 媒体已更新', Number(heroAfter[0].media_id) === Number(upImage.id), heroAfter[0].media_id);

  const pubHero = await actx.newPage();
  watch(pubHero, errors);
  await pubHero.goto(BASE + '/', { waitUntil: 'networkidle' });
  await pubHero.waitForSelector('.hero-slide img');
  const heroSrc = await pubHero.locator('.hero-slide img').first().getAttribute('src');
  check('首页首屏图片即时更新为上传图片', heroSrc.includes(`/api/media/${upImage.id}`), heroSrc);
  await pubHero.waitForTimeout(400);
  await pubHero.screenshot({ path: path.join(OUT, 'home-1440-after-admin.png') });

  // reload persistence
  await admin.reload({ waitUntil: 'networkidle' });
  await admin.waitForSelector('.adm-shell');
  await sleep(300);
  const heroAfterReload = await admin.evaluate(async () => (await (await fetch('/api/admin/hero')).json()).rows);
  check('刷新后台后修改仍持久化', Number(heroAfterReload[0].media_id) === Number(upImage.id), heroAfterReload[0].media_id);
  await pubHero.reload({ waitUntil: 'networkidle' });
  const heroSrcReload = await pubHero.locator('.hero-slide img').first().getAttribute('src');
  check('刷新首页后修改仍持久化', heroSrcReload.includes(`/api/media/${upImage.id}`), heroSrcReload);
  await pubHero.close();
  await admin.bringToFront();

  // Restore hero image
  await nav('首屏轮播').click();
  await admin.waitForSelector('.adm-row');
  await admin.locator('.adm-row').first().getByRole('button', { name: '编辑' }).click();
  await admin.waitForSelector('.adm-modal');
  const originalHeroId = 1;
  await admin.selectOption('#hero-media_id', String(originalHeroId));
  await admin.locator('.adm-modal button[type="submit"]').click();
  await waitToast(admin, '轮播图已保存');
  await admin.waitForFunction(() => !document.querySelector('.adm-modal'));
  await sleep(200);
  const heroRestored = await admin.evaluate(async () => (await (await fetch('/api/admin/hero')).json()).rows);
  check('首屏图片恢复默认', Number(heroRestored[0].media_id) === originalHeroId, heroRestored[0].media_id);

  /* -------------------------- HOME SECTIONS -------------------------- */
  await nav('首页版块顺序').click();
  await admin.waitForFunction(() => document.querySelector('.adm-page-head h1')?.textContent.trim() === '首页版块顺序');
  await admin.waitForSelector('.adm-row');
  const sectionRows = await admin.locator('.adm-row').count();
  check('首页版块 8 个', sectionRows === 8, sectionRows);
  await admin.locator('.adm-row:has-text("项目成果")').first().getByRole('button', { name: '下移' }).click();
  await waitToast(admin, '显示顺序已更新');
  await sleep(300);
  const sectionsAfter = await admin.evaluate(async () => (await (await fetch('/api/admin/home-sections')).json()).rows);
  check('首页版块顺序已调整', sectionsAfter[0].key === 'about' && sectionsAfter[1].key === 'achievements', sectionsAfter.slice(0, 3).map((s) => s.key).join(','));
  const pubOrder = await actx.newPage();
  watch(pubOrder, errors);
  await pubOrder.goto(BASE + '/', { waitUntil: 'networkidle' });
  await sleep(300);
  const secIds = await pubOrder.evaluate(() => Array.from(document.querySelectorAll('main > section')).map((s) => s.id));
  check('首页区块顺序随后台调整', secIds[0] === 'top' && secIds[1] === 'about' && secIds[2] === 'achievements', secIds.join(','));
  await pubOrder.close();
  await admin.bringToFront();
  await admin.locator('.adm-row:has-text("项目成果")').first().getByRole('button', { name: '上移' }).click();
  await waitToast(admin, '显示顺序已更新');
  await sleep(300);
  const sectionsRestored = await admin.evaluate(async () => (await (await fetch('/api/admin/home-sections')).json()).rows);
  check('首页版块顺序恢复', sectionsRestored[0].key === 'achievements' && sectionsRestored[1].key === 'about', sectionsRestored.slice(0, 3).map((s) => s.key).join(','));

  /* ----------------------------- SETTINGS ---------------------------- */
  await nav('站点设置').click();
  await admin.waitForFunction(() => document.querySelector('.adm-page-head h1')?.textContent.trim() === '站点设置');
  await admin.locator('.adm-settings-tabs button', { hasText: '首页首屏' }).click();
  await admin.waitForSelector('#setting-hero_title_line1');
  const originalLine = await admin.inputValue('#setting-hero_title_line1');
  await admin.fill('#setting-hero_title_line1', originalLine + '治理');
  await admin.locator('button[type="submit"]', { hasText: '保存站点设置' }).click();
  await waitToast(admin, '站点设置已保存');
  const settingsAfter = await admin.evaluate(async () => (await (await fetch('/api/admin/settings')).json()).settings);
  check('站点设置写入数据库', settingsAfter.hero_title_line1 === originalLine + '治理', settingsAfter.hero_title_line1);
  const pubSettings = await actx.newPage();
  watch(pubSettings, errors);
  await pubSettings.goto(BASE + '/', { waitUntil: 'networkidle' });
  const h1Changed = await pubSettings.locator('h1').first().innerText();
  check('首页标题文案随设置更新', h1Changed.replace(/\s+/g, '').includes(originalLine + '治理'), h1Changed.replace(/\s+/g, ' '));
  await pubSettings.close();
  await admin.bringToFront();
  await admin.fill('#setting-hero_title_line1', originalLine);
  await admin.locator('button[type="submit"]', { hasText: '保存站点设置' }).click();
  await waitToast(admin, '站点设置已保存');
  const settingsRestored = await admin.evaluate(async () => (await (await fetch('/api/admin/settings')).json()).settings);
  check('站点设置恢复原值', settingsRestored.hero_title_line1 === originalLine, settingsRestored.hero_title_line1);

  /* --------------------------- CLEAN MEDIA --------------------------- */
  await nav('媒体库').click();
  await admin.waitForFunction(() => document.querySelector('.adm-page-head h1')?.textContent.trim() === '媒体库');
  await admin.waitForSelector('.adm-media-card');
  // Wait a moment for hero cache? no; delete uploaded media via UI
  for (const title of ['自动化测试图片', '自动化测试视频', '自动化测试文件']) {
    const card = admin.locator('.adm-media-card', { hasText: title }).first();
    await card.scrollIntoViewIfNeeded();
    admin.once('dialog', (d) => d.accept());
    await card.getByRole('button', { name: '删除' }).click();
    await admin.waitForFunction((t) => !Array.from(document.querySelectorAll('.adm-media-card')).some((c) => c.textContent.includes(t)), title, { timeout: 15000 });
  }
  const mediaRemaining = await admin.evaluate(async () => (await (await fetch('/api/admin/media')).json()).rows);
  check('测试媒体已清理（恢复 16 条）', mediaRemaining.length === 16, mediaRemaining.length);
  const removedIds = [upImage.id, upVideo.id, upFile.id];
  check('测试媒体记录已删除', !mediaRemaining.some((m) => removedIds.includes(m.id)));

  /* ---------------------------- MOBILE ADMIN ------------------------- */
  await admin.setViewportSize({ width: 390, height: 844 });
  await admin.reload({ waitUntil: 'networkidle' });
  await admin.waitForSelector('.adm-shell');
  await sleep(400);
  const aov = await overflow(admin);
  check('后台 390 无横向溢出', aov <= 1, `overflow=${aov}`);
  await admin.screenshot({ path: path.join(OUT, 'admin-mobile-390.png') });

  /* ------------------------------ LOGOUT ----------------------------- */
  await admin.setViewportSize({ width: 1440, height: 900 });
  await admin.locator('button', { hasText: '退出登录' }).click();
  await admin.waitForURL('**/admin/login', { timeout: 15000 });
  check('退出登录成功', admin.url().endsWith('/admin/login'));
  await admin.goto(BASE + '/admin', { waitUntil: 'networkidle' });
  await admin.waitForURL('**/admin/login', { timeout: 15000 });
  check('退出后再次访问 /admin 仍需登录', admin.url().endsWith('/admin/login'));
  const unauth = await fetch(BASE + '/api/admin/achievements');
  check('未登录调用后台 API 返回 401', unauth.status === 401, unauth.status);

  /* --------------------------- ERROR SUMMARY ------------------------- */
  const unexpected = errors.filter((e) => {
    if (e.type === 'pageerror') return true;
    if (e.type === 'http') return true;
    if (/Failed to load resource: the server responded with a status of (401|409)/.test(e.text)) return false;
    if (/401 \(Unauthorized\)/.test(e.text)) return false;
    return true;
  });
  check('无页面 JS 错误与 5xx 响应', unexpected.length === 0, unexpected.slice(0, 5).map((e) => `${e.type}:${e.text}`).join(' || '));

  const failed = checks.filter((c) => !c.ok);
  const result = {
    base: BASE,
    finishedAt: new Date().toISOString(),
    total: checks.length,
    failed: failed.length,
    checks,
    errors,
    unexpectedErrors: unexpected,
  };
  fs.writeFileSync(RESULT_FILE, JSON.stringify(result, null, 2));
  console.log(`\n==== ${checks.length - failed.length}/${checks.length} checks passed, failed=${failed.length} ====`);
  if (failed.length) console.log(failed.map((f) => `FAIL ${f.name} ${f.detail}`).join('\n'));

  await browser.close();
  process.exit(failed.length ? 1 : 0);
})().catch(async (err) => {
  console.error('E2E crashed:', err);
  try {
    fs.writeFileSync(RESULT_FILE, JSON.stringify({
      crashed: true, message: String(err && err.stack || err), checks, errors,
    }, null, 2));
  } catch {}
  process.exit(2);
});
