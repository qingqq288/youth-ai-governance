# 测试与验收报告

> 项目：生成式人工智能青少年模式的多主体协同治理机制研究 · 项目数字展厅  
> 版本：V1.0（Next.js 15 + SQLite + 本地持久化上传）  
> 测试时间：2026-12-15 23:30 — 2026-12-16 00:30（Asia/Shanghai）  
> 测试环境：Windows；Node.js v22.23.5；npm 10.9.9；Next.js 15.5.29；React 19.1.0；better-sqlite3 12.4.x；sharp 0.34.x；Chrome 157.0.8103.81（由 playwright-core 1.66.0 启动）；站点 `http://localhost:3000`

---

## 1. 结论摘要

| 检查项 | 结果 |
|---|---|
| 生产构建 `npm run build` | **通过**（Next.js 15.5.29，公开页 / 后台 / API 全部生成） |
| 冒烟测试 `npm run smoke` | **15 / 15 通过** |
| 浏览器端到端测试 `npm run test:e2e` | **100 / 100 通过**（failed=0，unexpectedErrors=0） |
| 安全回归 `npm run test:security` | **9 / 9 通过** |
| 手工视觉检查 | 首页、6 个内页、后台登录 / 工作台 / 首屏 / 成果 / 媒体 / 设置 / 移动端截图逐项目检；视觉统一、可用 |
| 测试后数据清理 | 媒体恢复 **16 条**（3 条测试媒体已删除）；成果恢复 **4 条**；首屏第一张恢复 media #1；首页 8 个版块顺序恢复默认；站点设置恢复原值 |

> 自动 E2E 的 6 条 console error 均为**预期中的 401**：`/admin` 初次加载调用 `/api/auth/me` 的未登录响应、以及错误密码登录用例；`unexpectedErrors` 为 0，无页面 JS 异常、无 5xx 响应。

---

## 2. 构建验证

执行：`npm run build`

结果：成功。生成全部页面与接口路由：

- 公开站点：`/`、`/timeline`、`/research`、`/team`、`/achievements`、`/achievements/[id]`、`/media`、`/about`
- 后台：`/admin/login`、`/admin`
- 认证：`/api/auth/login`、`/api/auth/logout`、`/api/auth/me`
- 管理接口：`/api/admin/[entity]`、`/api/admin/[entity]/[id]`、`/api/admin/[entity]/reorder`、`/api/admin/settings`
- 媒体：`/api/media/upload`、`/api/media/external`、`/api/media/[id]`

构建后以 `npm run start`（`next start -p 3000`）启动，服务监听 `http://localhost:3000`。  
说明：项目未采用 `output: 'standalone'`；尝试 standalone 时出现 Next 内部模块缺失错误，故回归普通 `next build` + `next start`。部署方式见 [03-deployment.md](03-deployment.md)。

---

## 3. 冒烟测试（15 项）

命令：`npm run smoke`（默认 `BASE_URL=http://127.0.0.1:3000`）

| # | 检查 | 结果 |
|---|---|---|
| 1–8 | 8 个页面 HTTP 200 且包含关键字：`/`、`/timeline`、`/research`、`/team`、`/achievements`、`/media`、`/about`、`/admin/login` | 全部通过 |
| 9 | 未登录 `GET /api/auth/me` → 401 | 通过 |
| 10 | 未登录 `GET /api/admin/*` → 401 | 通过 |
| 11 | 错误密码登录 → 401 | 通过 |
| 12 | 正确管理员登录 → 200 + 会话 Cookie | 通过 |
| 13 | 登录后读取管理 API → 200，rows=4 | 通过 |
| 14 | 退出登录 → 200 | 通过 |
| 15 | 退出后旧会话失效 → 401 | 通过 |

输出：`SMOKE OK`。

---

## 4. 浏览器端到端测试（100 项）

命令（需先启动站点）：`npm run test:e2e`

- 脚本：`tests/e2e-site.cjs`（Playwright-core + 系统 Chrome；可用 `CHROME_PATH`、`ADMIN_USERNAME`、`ADMIN_PASSWORD`、`BASE_URL` 覆盖）
- 结果 JSON：`tests/e2e-site-result.json`（`total: 100`、`failed: 0`、`unexpectedErrors: []`、`errors: 6` 均为预期 401）
- 截图输出：`docs/screenshots/site/`
- 测试结束自动清理以“自动化测试”开头的成果/媒体数据。

### 4.1 公开站点与移动端（58 项）

| 范围 | 检查内容 | 结果 |
|---|---|---|
| 首页 20 项 | 标题/项目名 H1、7 项导航、4 张首屏轮播、3 张团队掠影、首页 10 个锚点区块、管理员入口 2 处、全部 reveal 显现（hidden=0）、1440 无横向溢出、图片全部加载、无视频时保持空状态（无 `<video>`） | 通过 |
| 6 个内页 × 4 项 = 24 项 | `/timeline`、`/research`、`/team`、`/achievements`、`/media`、`/about`：页面标题、1440 无横向溢出、图片加载、导航高亮 active=1 | 通过 |
| 内容与交互 11 项 | 历程 4 节点；研究体系 8 模块及 Tab 切换（研究背景 → 研究目标）；团队 4 档案位 + 3 张掠影；成果 4 条 + 详情页；媒体缩略图 16 张、灯箱打开、Esc 关闭；关于页联系卡 | 通过 |
| 移动端 3 项 | 首页 390 无横向溢出（overflow=0）；移动菜单打开；菜单跳转到关于页 | 通过 |

### 4.2 登录、后台与持久化（42 项）

| 范围 | 检查内容 | 结果 |
|---|---|---|
| 认证与仪表盘 8 项 | 未登录访问 `/admin` 跳转登录页；错误密码被拒绝（提示“账号或密码不正确”）；管理员登录成功；仪表盘 4 个 KPI；KPI 数值 `4 / 4 / 4 / 16`；后台导航 14 项；成果列表 4 条 | 通过 |
| 成果 CRUD 6 项 | 新增成果（4→5）；公开成果页出现新增成果；编辑成果；上移排序；删除成果（回到 4） | 通过 |
| 媒体上传与呈现 13 项 | 上传图片（`seed-assets/library-01.jpg`）→ 重编码为 `img-<uuid>.jpg` 并生成缩略图；MediaRecorder 生成 WebM（`video/webm;codecs=vp8`，110 字节）并上传 → `vid-<uuid>.webm`；上传 PDF → `file-<uuid>.pdf`；数据库记录 id 26/27/28；公开 `/media` 显示上传的视频与文件 | 通过 |
| 首屏替换与持久化 7 项 | 后台 hero 媒体更新为 26；首页首屏即时显示 `/api/media/26`；刷新后台仍持久化；刷新首页仍持久化；恢复默认首屏（media #1）；4 条轮播；无报错 | 通过 |
| 首页版块排序 5 项 | 8 个版块；后台调整顺序为 `about, achievements, questions, …`；首页区块顺序随之为 `top, about, achievements, questions, timeline, video, team, letters, updates`；恢复默认顺序 | 通过 |
| 站点设置 3 项 | 修改首页标题第二行写入数据库；首页标题即时更新；恢复原值 | 通过 |
| 清理与收尾 6 项 | 测试媒体清理恢复 16 条、记录已删除；后台 390 无横向溢出；退出登录；退出后访问 `/admin` 需重新登录；未登录后台 API 401；无页面 JS 错误与 5xx 响应 | 通过 |

> 本轮上传测试生成的媒体 id 为 26/27/28；测试后已删除这些记录及对应 `uploads/` 文件（数据库自增计数继续递增属正常现象）。

### 4.3 测试后数据库复核

独立查询 `data/app.db`（测试结束后）：

- `media` 总数：**16**（16 张种子图）
- 测试成果行：**0**；`achievements` 总数：**4**
- `hero_slides` 第一条 `media_id`：**1**
- `home_sections` 顺序：`achievements, about, questions, timeline, video, team, letters, updates`
- `settings.hero_note`：`首页配图为演示素材（非项目实拍）· 后台可替换为项目实拍`

---

## 5. 安全回归（9 项）

命令：`npm run test:security`（脚本 `tests/security-check.mjs`，只发只读/预期被拒请求，不产生数据）

| # | 检查 | 结果 |
|---|---|---|
| 1 | 安全测试账号可登录（后续检查用） | 通过 |
| 2 | 未登录访问管理 API → 401 | 通过 |
| 3 | 删除被首页轮播引用的媒体 → 409，并返回中文引用提示 | 通过 |
| 4 | 非法成果类别（“专利授权”不在枚举内）→ 400 | 通过 |
| 5 | 跨站 Origin 的写请求 → 403（`请求来源无效`） | 通过 |
| 6 | 非白名单外链视频 → 400 | 通过 |
| 7 | 以 `x-file-name: evil.svg` 上传 SVG/脚本伪装的图片 → 400 | 通过 |
| 8 | 首页返回 CSP 响应头（`default-src 'self'` 等） | 通过 |
| 9 | 首页返回 `X-Content-Type-Options: nosniff` | 通过 |

补充验证的响应头：`Content-Security-Policy`、`X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy: strict-origin-when-cross-origin`、`Permissions-Policy: camera=(), microphone=(), geolocation=()`。

**测试中实际验证的安全机制**：服务端会话 Cookie、未登录 401、错误密码拒绝、退出后会话失效、同源校验（403）、字段白名单/枚举校验（400）、媒体引用删除保护（409）、上传内容嗅探与重编码（拒绝伪装 SVG）、外链白名单、CSP 与基础安全响应头。

**未在本轮自动化中覆盖（代码实现，建议上线前人工/渗透测试）**：

- 登录失败限流（10 分钟内 5 次失败 → 429；为避免锁定管理员账号未跑）；
- 超大文件上传边界（图片 >10MB、视频 >500MB、文件 >50MB）与解压炸弹/超大像素极限样本；
- 外部视频 iframe 的实际播放（依赖外网与各平台可用性）；
- 恶意 PDF/ZIP 的深度内容检查（当前只做扩展名 + 魔数校验，未接入病毒扫描）；
- 会话固定/窃取、HTTPS 下 Secure Cookie 实网验证；
- 并发写入、SQLite 多实例与高压场景。

---

## 6. 响应式与视觉检查

### 6.1 自动化视口

- **1440×900**：首页与 6 个内页均无横向溢出；首页整页高度约 10,172px（含新增成果卡片与团队掠影区）。
- **390×844**：首页与后台均无横向溢出；移动菜单可打开并跳转。

CSS 中的响应式断点为 1180 / 1024 / 720 / 380（移动菜单切换、两栏转单栏、卡片密度、时间轴与手写信布局、轮播控件缩放等）。  
**1024 / 768 / 360 三个中间视口未纳入本轮最终 E2E 的逐项断言**（早期原型阶段曾在相同样式体系下检查无溢出）；如验收要求逐视口证据，建议按 `docs/02-homepage-visual-spec.md` §9 的清单补一轮人工/自动截图。

### 6.2 人工视觉检查

已逐项查看并确认的正式站点截图（`docs/screenshots/site/`）：

| 文件 | 内容 |
|---|---|
| `home-1440-hero.png` | 桌面首屏：项目名称、研究定位、治理星图、轮播控制、演示素材说明 |
| `home-1440-full.png` | 首页整页（成果前置、概述、问题、历程、视频空状态、团队+掠影、手写信、动态、页脚） |
| `home-1440-after-admin.png` | 后台修改首屏图片与标题后的首页效果（演示） |
| `home-390-full.png` | 移动端首页整页 |
| `timeline-1440-full.png` | 项目历程页（4 阶段、图片/视频/附件位） |
| `research-1440-full.png` | 研究体系页（8 模块 + 核心研究问题） |
| `team-1440-full.png` | 团队风采页（成员档案、掠影、团队视频空状态） |
| `achievements-1440-full.png` | 项目成果页（分类筛选、搜索、排序、成果卡） |
| `media-1440-full.png` | 媒体中心（大图轮播、缩略图、视频/文件空状态） |
| `about-1440-full.png` | 关于与联系页 |
| `admin-login.png` | 后台登录页 |
| `admin-dashboard.png` | 后台工作台（真实数据：4 / 4 / 4 / 16） |
| `admin-hero.png` | 首屏轮播管理 |
| `admin-achievements.png` | 项目成果管理 |
| `admin-media.png` | 媒体库（上传、外链视频、筛选、排序） |
| `admin-settings.png` | 站点设置 |
| `admin-mobile-390.png` | 后台移动端 |

说明：以上后台截图为**干净初始状态**（在 E2E 测试结束、数据恢复默认后单独截取）；`home-1440-after-admin.png` 展示的是演示修改效果。旧 `docs/screenshots/` 根目录与 `sections/`、`admin/` 下的文件属于此前纯前端原型阶段的历史截图，不代表正式实现。

---

## 7. 真实性与数据边界

- 首页成果数据为 4 项初始资料（12 项专利相关成果、1 篇 SCI、1 篇中文科技期刊数据库收录论文、共青团中央青少年发展课题申报），全部以“待核实 / 申报阶段 · 待核实”展示；专利未被写成授权，课题申报未被写成已立项。
- 16 张图片来自 Unsplash，作为**演示素材**；首页 Hero 底部、团队掠影说明与媒体库图片说明均标注非项目实拍。成员、手写信、项目视频、联系方式等为占位状态，未编造真实姓名、照片或获奖。
- 后台支持替换所有图片/文字并持久化；实际成果明细、成员资料、时间轴日期、联系方式等需项目组核实后录入。
- 媒体库/团队视频/首页视频区在无真实视频时保持空状态或“预留位”，不显示虚假播放内容；上传真实 MP4/WebM 后即可播放。

---

## 8. 未验证/已知限制

1. **Dockerfile 与 docker-compose.yml 未在本机实际构建运行**（本环境未执行 Docker 构建）；配置按已在本机验证的 `next start` 方案编写，首次服务器部署请按 [03-deployment.md](03-deployment.md) 检查。
2. **未做视频转码**：只校验容器/魔数并存储 MP4/WebM；上传 HEVC 等浏览器不支持的编码可能无法播放，建议上传 H.264/AAC MP4。
3. **无单元测试框架**：当前测试为 Build + Smoke + E2E + Security + 人工视觉检查；如项目继续演进，建议补充 Vitest 单元测试与数据库迁移测试。
4. **登录限流未自动化验证**；且限流为进程内内存计数，多实例下不共享。
5. **修改密码只有服务器脚本**（`npm run set-password -- admin "新密码"`），后台界面暂无改密表单。
6. **单实例 SQLite**：不支持多实例并发写入；上传文件存本地 `data/uploads/`，未接入对象存储/CDN。
7. **中间响应式视口**（1024/768/360）未纳入最终自动断言。
8. **E2E 依赖默认管理员密码**；修改密码后需通过 `ADMIN_PASSWORD` 环境变量运行。
9. **Docker/云服务器 HTTPS** 的实际证书签发与 Nginx 配置切换未在本机实网验证；需按部署文档在目标服务器执行。

---

## 9. 复现方式

```bash
# 1) 构建并启动（生产模式）
npm ci
npm run build
npm run start        # 另开终端或后台守护

# 2) 冒烟与安全回归
npm run smoke
npm run test:security

# 3) 浏览器 E2E（需要本机 Chrome；可用 CHROME_PATH 指定）
npm run test:e2e
```

> E2E 会创建并清理以“自动化测试”命名的成果与媒体；运行前请确认数据库已初始化（首次 `npm run start` 自动初始化）。如修改了管理员密码，请设置 `ADMIN_PASSWORD=...`。
