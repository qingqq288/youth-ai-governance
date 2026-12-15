# 总体架构设计方案（V1.0 实现版）

> 项目：**《生成式人工智能青少年模式的多主体协同治理机制研究》项目数字展厅**  
> 状态：已实现并部署可用。本文档描述当前运行代码的真实架构、数据模型、接口与安全设计，不再区分“演示原型”和“正式后台”。
> 早期设计稿（V0.1/V0.3）中 PostgreSQL + Auth.js + S3 的选型已按单机、低运维成本原则调整为 SQLite + 本地持久化文件存储 + 自建会话认证，详见 [§11 与早期方案的差异](#11-与早期设计方案的差异)。

---

## 1. 设计目标与原则

| 原则 | 实现方式 |
|---|---|
| 真实可用 | 所有页面由数据库实时驱动；后台是真实账号认证 + 服务端权限 + 数据库写入 + 文件落盘 |
| 内容真实 | 初始成果全部为“待核实”；专利不写成授权、课题申报不写成立项；成员姓名、手写信、视频为空时显示占位与说明 |
| 可持续更新 | 首页版块顺序、首屏轮播、成果、历程、研究模块、团队成员、手写信、动态、媒体与 41 项站点文案均可在后台修改 |
| 简洁专业 | 深蓝/科技蓝/白色 + 少量金色；不使用廉价的霓虹/故障风；少阴影、细线、编辑式网格 |
| 安全优先 | 服务端强制鉴权、同源校验、上传魔数校验与重编码、随机文件名、被引用媒体禁止删除、安全响应头 |
| 单机可部署 | 一个 Next.js 进程 + 一个 SQLite 文件 + 一个 uploads 目录；Docker Compose 一键部署，Nginx 终止 HTTPS |

---

## 2. 总体架构

```
┌────────────────────────────── 浏览器 ──────────────────────────────┐
│  公开访客：/、/timeline、/research、/team、/achievements、/media、/about  │
│  管理员：/admin/login、/admin（React 客户端管理台）                        │
└───────────────────────────────┬───────────────────────────────────┘
                                │ HTTPS / HTTP（Nginx 反向代理）
┌───────────────────────────────▼───────────────────────────────────┐
│                    Next.js 15.5.29（App Router）                    │
│  app/(site)/*  Server Components + 客户端交互组件                     │
│  app/admin/*   登录页、后台入口（AdminApp 客户端）                     │
│  app/api/*     认证 / 通用实体 CRUD / 设置 / 媒体上传与读取           │
│  lib/*         db、auth、password、paths、media、content、entities*   │
├───────────────────────────────┬───────────────────────────────────┤
│  better-sqlite3（WAL）          │  sharp / 流式上传 / 文件系统          │
│  data/app.db                   │  data/uploads/*、data/tmp/*         │
│  15 张业务表                    │  通过 /api/media/[id] 读取            │
└───────────────────────────────┴───────────────────────────────────┘
```

**运行形态**：单实例 Node.js 进程（`next start`）。Node 进程只负责渲染与服务端逻辑；页面数据全部来自 SQLite；媒体文件落在本机磁盘，经受控 API 返回（不直接暴露文件系统路径）。

**部署拓扑**：Nginx（80/443，TLS、上传与 Range 反代）→ Next.js web 容器（3000）→ `/app/data` 持久化卷；`/app/backups` 持久化卷；备份任务通过 `scripts/backup.mjs` 定时执行。

---

## 3. 技术选型

| 层 | 选型 | 说明 |
|---|---|---|
| 运行时 | Node.js 22 LTS | 已验证 v22.23.5 |
| 框架 | Next.js 15.5.29（App Router） | Server Components + Route Handlers；原生 JSX，无 TypeScript、无额外 UI 库 |
| UI | React 19.1.0 + 自定义 CSS | 复用设计令牌：`app/base.css`（首页与公共层）、`app/globals.css`（内页/新增区块）、`app/admin/admin.css`（后台） |
| 数据库 | SQLite + better-sqlite3 ^12.4.1 | 单文件 `data/app.db`；WAL、外键、`busy_timeout=5000`；启动时自动建表与首次种子 |
| 图片处理 | sharp ^0.34.4 | 校验、重编码为 JPEG、生成缩略图、剥离 EXIF |
| 密码 | Node `crypto.scryptSync` | N=16384, r=8, p=1, keylen=64；格式 `scrypt$salt$hex` |
| 会话 | 自建数据库会话 + HttpOnly Cookie | `yag_session`，7 天有效；Cookie 值只存随机令牌，数据库只存 SHA-256 摘要 |
| 文件存储 | 本地磁盘 `data/uploads/` | 经 `/api/media/[id]` 提供缩略图、下载与视频 Range 播放 |
| 构建/部署 | `next build` + `next start`；Dockerfile / docker-compose / Nginx | 未采用 `output: standalone`（见 §11） |

---

## 4. 目录结构

```
youth-ai-governance/
├─ app/
│  ├─ layout.js                      根布局，引入 base.css / globals.css
│  ├─ (site)/layout.js               公开站点外壳：SiteHeader + main + SiteFooter + Reveal
│  ├─ (site)/page.js                 首页
│  ├─ (site)/timeline/page.js        项目历程
│  ├─ (site)/research/page.js        研究体系
│  ├─ (site)/team/page.js            团队风采
│  ├─ (site)/achievements/page.js    项目成果列表
│  ├─ (site)/achievements/[id]/page.js 成果详情
│  ├─ (site)/media/page.js           媒体中心
│  ├─ (site)/about/page.js           关于联系
│  ├─ admin/                         layout.js / login/page.js / page.js / admin.css
│  ├─ api/auth/*                     login、logout、me
│  ├─ api/admin/[entity]/*           通用 CRUD、reorder、settings
│  ├─ api/media/*                    upload、external、[id]
│  ├─ base.css / globals.css
│  └─ icon.svg                       favicon
├─ components/
│  ├─ SiteHeader.jsx / SiteFooter.jsx / Reveal.jsx / BrandMark.jsx
│  ├─ HomeHero.jsx / TimelineTabs.jsx / ResearchTabs.jsx
│  ├─ AchievementsExplorer.jsx / MediaGallery.jsx / VideoPlayer.jsx
│  └─ AdminApp.jsx（约 1500 行，后台全部管理界面）
├─ lib/
│  ├─ db.js            建表 + 首次种子
│  ├─ paths.js         DATA_DIR / UPLOADS_DIR / DB_PATH / BACKUP_DIR
│  ├─ password.js      scrypt 哈希与令牌工具
│  ├─ auth.js          会话创建/校验/销毁、同源校验
│  ├─ api.js           requireAuth / apiError
│  ├─ entities.js      后台实体字段白名单与选项常量
│  ├─ entities-server.js 校验、CRUD、排序、引用检查
│  ├─ media.js         上传流、魔数识别、图片/视频/文件处理、外链白名单
│  ├─ content.js       公开页/首页数据聚合
│  └─ seed-data.js     初始管理员、41 项设置、4 项统计、4 阶段、8 模块、占位内容等
├─ scripts/            seed.mjs / backup.mjs / set-password.mjs / smoke.mjs
├─ seed-assets/        16 张初始演示图片（Unsplash，非项目实拍）
├─ deploy/             nginx.conf、nginx.https.conf.example、certbot 挂载点
├─ docs/               架构、视觉规范、部署、测试报告与截图
├─ prototype/          早期纯前端原型（历史设计参考，不参与生产运行）
├─ data/               app.db、uploads/、tmp/（运行时数据，应持久化并排除出版本库）
├─ backups/            备份输出
├─ Dockerfile / docker-compose.yml / .dockerignore / .env.example
├─ next.config.mjs / jsconfig.json / package.json
```

`jsconfig.json` 配置了 `@/*` → 项目根路径别名。

---

## 5. 路由与页面构成

### 5.1 公开路由

| 路由 | 渲染 | 数据来源 | 交互组件 |
|---|---|---|---|
| `/` | Server | `getHomeData()` + `getTimelineData()` | `HomeHero`（轮播）、`TimelineTabs`、`Reveal` |
| `/timeline` | Server | `getTimelineData()` | `Reveal` |
| `/research` | Server | `getResearchData(settings)` | `ResearchTabs`（8 模块键盘切换） |
| `/team` | Server | `getTeamPageData()` | `Reveal`、`VideoPlayer` |
| `/achievements` | Server | `getAchievementsData()` | `AchievementsExplorer`（客户端筛选/搜索/排序） |
| `/achievements/[id]` | Server | `getAchievementById()` | — |
| `/media` | Server | `getMediaLibrary()` | `MediaGallery`（分类、大图、灯箱、视频、文件） |
| `/about` | Server | `getSettings()` + `getTeamPageData()` | `Reveal` |

公开布局 `app/(site)/layout.js` 设置 `export const dynamic = 'force-dynamic'`，每次请求读取最新数据库内容；`Reveal` 在客户端注册 IntersectionObserver 并尊重 `prefers-reduced-motion`。

### 5.2 首页 10 个内容区段

`Hero`（固定首屏）→ 后台可排序的 8 个区块 → 页脚：

1. `achievements` 项目成果（数据板 + 前 3 条成果）
2. `about` 项目概述（含三个研究方向/支柱）
3. `questions` 核心研究问题
4. `timeline` 建设历程（Tab 面板，支持图片/视频/附件）
5. `video` 项目视频（无视频时为空状态）
6. `team` 团队风采（4 个档案位 + 调研掠影）
7. `letters` 手写信（1 主 + 2 侧卡，支持扫描件）
8. `updates` 项目动态

区块编号根据 `home_sections` 中可见项的实际顺序动态生成。

### 5.3 后台路由

| 路由 | 说明 |
|---|---|
| `/admin/login` | 左右分栏登录页；已登录自动跳转 `/admin`；密码显示切换；不展示默认密码 |
| `/admin` | 客户端校验会话；未登录跳登录页；登录后渲染 `AdminApp`：工作台、14 个导航入口（工作台 + 13 个管理面板）、退出登录 |

`app/admin/layout.js` 设置 `robots: noindex, nofollow`，不加载公开页头尾。

---

## 6. 数据模型（SQLite，15 张表）

所有表由 `lib/db.js` 的 `CREATE TABLE IF NOT EXISTS` 自动创建。字段时间统一为 ISO 字符串；`visible` 为 0/1；`sort_order` 默认按 10 步进。

| 表 | 关键字段 | 说明 |
|---|---|---|
| `settings` | `key` PK、`value` | 站点设置（41 项 + 内部标记 `initialized`）；`getSettings()` 与 `DEFAULT_SETTINGS` 合并，缺省键自动回退默认值 |
| `users` | `id`、`username` UNIQUE、`password_hash`、`created_at` | 管理员账号 |
| `sessions` | `token_hash` PK、`user_id`→users、`expires_at`（毫秒）、`created_at` | 会话；7 天后过期；改密时清空 |
| `media` | `id`、`kind`(image/video/file)、`source`(upload/external)、`title`、`alt`、`category`、`filename`、`thumb_filename`、`original_name`、`mime`、`size`、`width`、`height`、`external_url`、`provider`、`poster_media_id`→media、`sort_order`、`visible`、`created_at` | 媒体库；所有页面均引用 media.id |
| `hero_slides` | `id`、`media_id`→media、`alt`、`sort_order`、`visible`、`created_at` | 首页轮播项 |
| `stats` | `id`、`value`、`unit`、`label`、`status_label`、`note`、`sort_order`、`visible` | 首页成果数据板 |
| `research_questions` | `id`、`question`、`description`、`sort_order`、`visible` | 核心研究问题 |
| `timeline_nodes` | `id`、`phase`、`time_label`、`title`、`description`、`outcomes` JSON、`media_id`、`video_media_id`、`attachments` JSON、`sort_order`、`visible` | 项目历程节点 |
| `research_sections` | `id`、`kind`、`title`、`summary`、`body`、`items` JSON、`sort_order`、`visible` | 研究体系 8 模块；`kind` 取值 background/goals/contents/framework/roadmap/methods/innovations/mechanism |
| `team_members` | `id`、`name`、`role`、`category`、`bio`、`photo_id`、`sort_order`、`visible` | 团队成员档案 |
| `team_gallery` | `id`、`media_id`、`caption`、`sort_order`、`visible` | 调研掠影 |
| `achievements` | `id`、`category`、`title`、`summary`、`description`、`date_label`、`status_label`、`status_type`、`verification_status`、`cover_id`、`attachments` JSON、`featured`、`sort_order`、`visible`、`created_at` | 项目成果；分类：专利/学术论文/科研课题/调研报告/技术成果/竞赛及获奖/其他 |
| `updates` | `id`、`title`、`category`、`date_label`、`body`、`sort_order`、`visible` | 项目动态 |
| `letters` | `id`、`title`、`writer_name`、`writer_relation`、`written_date_label`、`body`、`scan_id`、`sort_order`、`visible` | 手写信；初始为 3 个预留位 |
| `home_sections` | `id`、`key` UNIQUE、`label`、`visible`、`sort_order` | 首页 8 区块顺序与显隐；无新增/删除 |

**状态语义**

- `achievements.status_label`：展示用中文状态（可自由编辑）；`status_type`：`pending | active | done | muted`，映射 UI 样式类。
- `achievements.verification_status`：`unverified | partial | verified`，展示为“待核实 / 部分核实 / 已核实”。
- 初始 4 条成果：`专利相关成果（12 项）`（待核实）、`SCI 论文（1 篇）`（待核实）、`中文科技期刊数据库收录论文（1 篇）`（待核实）、`共青团中央青少年发展课题（申报）`（`status_label = 申报阶段 · 待核实`，不写“已立项”）。后台可改状态，但所有初始口径在文档与界面中明确提示。
- 19 字以内的数字在首页统计中补零显示（如 `01`、`12`）；数字由后台 `stats.value` 驱动。

**内容装饰**：`lib/content.js` 将媒体记录装饰为 `{ id, url, thumb, file_url, alt, title, mime, kind, source, embed_url, poster }` 等对象；页面组件不直接拼接存储路径。

---

## 7. 服务端接口

所有 `/api/admin/*` 与媒体上传接口均要求有效会话；`requireAuth(request)` 对非 GET/HEAD 请求额外校验同源（`Origin` 与 `Host` / `X-Forwarded-Host` 一致）。错误统一返回 `{ "error": "中文说明" }`，状态码 400/401/403/404/409/413/429/500。

### 7.1 认证

| 方法/路径 | 说明 |
|---|---|
| `POST /api/auth/login` | Body `{username,password}`；每 IP+用户名 10 分钟内最多 5 次失败，超限 429；成功设置 `yag_session` Cookie（HttpOnly、SameSite=Lax、Path=/、7 天；HTTPS 下 `COOKIE_SECURE=true` 时加 Secure），返回 `{user}` |
| `POST /api/auth/logout` | 删除当前会话并清 Cookie |
| `GET /api/auth/me` | 返回 `{user}` 或 401 |

### 7.2 通用后台 CRUD

`{entity}` 白名单（`lib/entities.js`）：`hero`、`stats`、`questions`、`timeline`、`research`、`team`、`team-gallery`、`achievements`、`updates`、`letters`、`media`、`home-sections`。

| 方法与路径 | 说明 |
|---|---|
| `GET /api/admin/{entity}` | 返回 `{rows}`（`lines`/`pairs`/`media-multi` JSON 已解析为数组；media 行附带 url/thumb/file_url） |
| `POST /api/admin/{entity}` | JSON 创建；成功 201 返回 `{row}`；自动分配 `sort_order`；`home-sections` 不允许新增 |
| `GET /api/admin/{entity}/{id}` | 单条 |
| `PATCH /api/admin/{entity}/{id}` | 局部更新（字段白名单校验） |
| `DELETE /api/admin/{entity}/{id}` | 删除；`media` 若被 hero/timeline/team/team-gallery/achievements/letters/poster 引用会返回 409 与中文原因，并删除磁盘文件；`home-sections` 不允许删除 |
| `POST /api/admin/{entity}/reorder` | Body `{ids}`，必须为当前实体全部 ID 的排列；按 10 步进重写 `sort_order` |
| `GET /api/admin/settings` | 返回全部 41 项设置（DB 值或默认值） |
| `PUT /api/admin/settings` | Body 为**扁平** `{key: value}`；仅允许 `DEFAULT_SETTINGS` 的键，单值 ≤ 20000 字符；返回 `{settings}` |

**字段校验**（`lib/entities-server.js`）：必填、字符串最大长度、数字整数范围、select 选项合法值、checkbox 归一化为 1/0、`text` 单行化、`textarea` 保留换行；`lines` 接受数组或换行分隔字符串；`pairs` 接受数组或每行 `标签｜说明`；`media` 单值需存在且 kind 匹配（NULL 允许，required 时禁止）；`media-multi` 为存在且 kind=file 的 ID 数组。select 选项兼容 `['值']` 与 `[['值','标签']]` 两种格式。

### 7.3 媒体

| 方法与路径 | 说明 |
|---|---|
| `POST /api/media/upload?kind=image\|video\|file&title=&alt=&category=&poster_media_id=` | 请求体为**文件原始流**；Header `x-file-name`（`encodeURIComponent` 编码的原文件名）。服务端按 kind 限额、魔数校验、处理并写库，返回 `{ok,id,media}` |
| `POST /api/media/external` | Body `{url,title,alt,category,poster_media_id}`；`title` 必填；URL 主机白名单：`bilibili.com`、`youtube.com`、`youtu.be`、`vimeo.com`、`youku.com`；服务端转换为 embed URL |
| `GET /api/media/{id}` | 支持 `?variant=thumb`、`?download=1`（`Content-Disposition: attachment`）、Range（206）用于视频拖动；外链视频返回 302 到 embed URL |
| 媒体元数据 | 通过 `PATCH /api/admin/media/{id}` 修改 title/alt/category/poster_media_id/visible；`DELETE` 删除 |

**上传限制**

| 类型 | 限制 | 校验与处理 |
|---|---|---|
| 图片 | ≤ 10MB；JPEG / PNG / WebP；最大输入像素 4000 万；边长 ≤ 12000px | 魔数校验 → sharp 校验 → 旋转/展平 → 重编码 JPEG（主图长边 ≤ 2560，q86；缩略图长边 ≤ 640，q78），剥离 EXIF；文件名 `img-<uuid>.jpg` 与 `img-<uuid>-thumb.jpg` |
| 视频 | ≤ 500MB；MP4（ftyp）/ WebM（EBML） | 魔数校验；不转码；文件名 `vid-<uuid>.mp4/.webm`；播放依赖浏览器原生能力 |
| 文件 | ≤ 50MB；PDF、DOCX、XLSX、PPTX、ZIP | 扩展名 + 魔数校验（PDF 为 `%PDF-`；其余为 ZIP 头 `PK\x03\x04`）；文件名 `file-<uuid>.<ext>` |

上传采用流式落盘（`for await (request.body)`），超限中止并清理临时文件。禁止 SVG、HTML、JS、可执行文件。服务器先写 `data/uploads/` 再入库；失败时清理已生成的临时/最终文件。

---

## 8. 认证与安全设计

- **密码存储**：`scrypt`（`N=16384,r=8,p=1`，16 字节盐，64 字节派生密钥），常量时间比较；不保存明文。
- **会话**：登录生成 32 字节随机令牌返回 Cookie，数据库只存 SHA-256；每次请求查询会话并校验过期时间；退出/改密删除会话。
- **权限**：公开路由无需登录；`/admin` 客户端路由跳转 + 所有 `/api/admin/*` 与上传接口服务端强制鉴权；后台页面 `noindex`。
- **CSRF**：会话 Cookie `SameSite=Lax` + 变更请求必须同源（Origin 校验）；`form-action 'self'`。
- **上传安全**：魔数优先、白名单类型、尺寸/像素限制防解压炸弹、重编码剥离元数据、随机文件名、存储于 Web 根之外、`Content-Disposition` 下载附件。
- **XSS**：React 文本转义；后台不渲染用户 HTML；无 `dangerouslySetInnerHTML` 用户内容；富文本用换行分段。
- **响应头**：CSP（`script-src 'self' 'unsafe-inline'`，开发模式加 `'unsafe-eval'`；`style-src 'self' 'unsafe-inline'`；`img-src 'self' data: blob:`；`media-src 'self' blob:`；`frame-src` 仅允许 B 站/YouTube/Vimeo/优酷播放器；`object-src 'none'`；`frame-ancestors 'self'`）、`X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`、`Referrer-Policy: strict-origin-when-cross-origin`、`Permissions-Policy: camera=(), microphone=(), geolocation=()`。
- **登录限流**：内存 Map，按 `ip + username` 10 分钟窗口计数最多 5 次失败；重启清零（单实例可接受，未来可移至网关层）。
- **隐私**：不采集访客个人信息；公开站点不提供原始调研数据；成员照片、未成年人信息、手写信扫描件由项目组确认授权与脱敏后自行上传；文档中已明确提示。

**已知安全边界**：`unsafe-inline` 为 Next.js 内联脚本所需，未配置 nonce；登录限流为单进程内存实现；未集成第三方 WAF/病毒扫描；文件下载依赖管理员上传前确认来源可信。

---

## 9. 持久化、备份与恢复

- **数据位置**：`DATA_DIR`（默认 `<项目>/data`）下 `app.db`（含 `-wal`、`-shm`）、`uploads/`、`tmp/`。
- **备份脚本** `scripts/backup.mjs`：调用 `db.backup()` 生成一致的 SQLite 副本到 `backups/YYYYMMDD-HHmmss/app.db`，递归复制 `uploads/`，写入 `manifest.json`；保留最近 `BACKUP_KEEP`（默认 14）份。建议 cron/systemd timer 每日执行，并同步 `backups/` 到异地或对象存储。
- **恢复流程**：停止服务 → 将备份 `app.db` 复制为 `data/app.db`（删除旧 `-wal/-shm`）→ 以备份 `uploads/` 覆盖 `data/uploads/` → 启动服务 → 访问后台核对内容与媒体。
- **首次种子**：仅当 `settings.initialized` 不存在时执行，创建管理员、16 条媒体、4 条轮播、4 项统计、3 个问题、4 个阶段、8 个研究模块、4 个团队位、3 张掠影、4 条成果、3 条动态、3 个手写信位、8 个首页版块；写入 `initialized=1`。重复启动不会重复写入。

---

## 10. 前端实现说明

### 10.1 首页

- `app/(site)/page.js` 为 Server Component；按 `home_sections` 可见顺序渲染。首屏 `HomeHero` 为客户端轮播：自动间隔取自 `settings.hero_interval_ms`（3–15 秒，默认 6500ms），支持上一张/下一张/圆点/暂停，悬停或键盘焦点进入时临时暂停（`.is-suspended`），减少动效偏好默认暂停。
- `TimelineTabs` 支持 `←/→/Home/End`；优先显示阶段视频/图片，否则显示数字阶段艺术；附件以 `/api/media/{id}?download=1` 下载。
- `ResearchTabs` 支持 8 模块键盘切换；`kind=mechanism` 渲染多主体关系图，`kind=roadmap` 渲染步骤流，卡片型模块强调要点。

### 10.2 内页

- 成果页 `AchievementsExplorer`：分类、搜索（标题/简介/描述）、排序（默认/最新/最早）、客户端实时筛选，卡片统一展示状态与核实标记。
- 媒体页 `MediaGallery`：图片分类筛选、大图轮播、缩略图、灯箱（Esc/方向键/背景关闭/锁定滚动）、视频分类与 HTML5/外链播放器、文件下载列表。
- 团队与关于页复用 `getTeamPageData()`；无照片时显示占位/首字，不伪造人员信息。

### 10.3 后台

- `components/AdminApp.jsx` 采用视图状态切换：工作台、通用 `EntityManager`、`MediaManager`、`SettingsManager`。
- 列表行支持上移/下移（调用 reorder 接口）、编辑、删除（confirm）；表单按实体配置动态生成，提交前做必填/数字范围校验，错误在弹窗内展示。
- 媒体上传使用原生 `fetch` 流式发送文件；前端先检查类型与大小；后台显示上传进度状态与结果 Toast；上传成功后自动刷新媒体列表。
- 所有管理操作成功后刷新对应数据，并展示 3.6 秒 Toast；会话过期（401）提示刷新登录。

---

## 11. 与早期设计方案的差异

| 早期设计（V0.1/V0.3） | 最终实现（V1.0） | 原因 |
|---|---|---|
| PostgreSQL 16 + Prisma | SQLite + better-sqlite3 | 项目为单机展示与管理，零外部服务、备份即单文件，部署与迁移成本最低 |
| Auth.js v5 + 数据库会话 + Argon2id | 自建会话 + scrypt | 仅单一管理员角色，方案更轻、依赖更少；安全性满足单管理员后台需求 |
| S3/MinIO 对象存储 | 本地 `data/uploads/` + 受控媒体 API | 单机部署无需对象存储；用持久化卷与备份覆盖 |
| TipTap 富文本 | 结构化字段 + 换行分段 | 避免 HTML 注入面，内容字段可校验；页面文字均可后台维护 |
| Next.js ISR + on-demand revalidate | `force-dynamic` 实时读取 | 数据量小，实时一致性优先 |
| `output: standalone` | `next start` + 完整 `node_modules` | 本环境 standalone 运行缺少 Next 内部 metadata 模块，试运行失败；普通生产启动稳定可靠 |
| 演示后台（localStorage） | 真实后台（SQLite + 会话 + 上传） | V0.3 原型仅用于确认交互，正式交付已全部替换为服务器持久化 |

**未来演进**：若并发或多实例需求增长，可将 `lib/db.js` 替换为 PostgreSQL 适配层，把媒体存储迁移到 S3 兼容对象存储；`lib/content.js` 与页面组件的数据形状可保持不变。

---

## 12. 已知限制

- 单实例/SQLite 单写；备份与恢复需人工/定时任务执行（已提供脚本）。
- 不进行视频转码；仅接受浏览器原生支持的 MP4/WebM。
- 登录限流计数在进程内存；不提供邮箱找回密码、双因素认证。
- 页面版式与源码不在浏览器中编辑；后台提供内容字段、图片、视频、文件、排序与显隐管理。
- 初始演示图片为 Unsplash 素材（非项目实拍）；成员姓名、部分图片、手写信扫描件与视频需项目组后续提供并上传。
- `prototype/` 目录保留为设计参考，不属于运行代码；`docs/` 中包含早期原型阶段的历史截图（`docs/screenshots/admin|sections`），正式站点截图为 `docs/screenshots/site/`。
