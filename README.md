# 项目数字展厅 · 官方网站与内容管理后台

《生成式人工智能青少年模式的多主体协同治理机制研究》项目数字展厅。  
本仓库是一个**可直接运行的完整网站**（非静态截图、非前端演示）：包含 7 个公开页面、真实管理员登录与权限、SQLite 数据库、持久化图片/视频/文件上传、全部内容的后台维护、备份脚本与 Docker 部署配置。

> 当前状态：**可生产构建、可运行、后台数据持久化**。  
> 本机运行地址：<http://localhost:3000>　后台入口：<http://localhost:3000/admin/login>

---

## 1. 快速开始

**环境要求**：Node.js 22 LTS（已验证 v22.23.5）、npm 10+；需要编译原生模块 `better-sqlite3` 与 `sharp` 的系统环境（Windows/macOS/Linux 常规环境或 Docker）。

```bash
cd youth-ai-governance
npm install

# 开发模式
npm run dev                 # http://localhost:3000

# 生产模式
npm run build
npm run start               # http://localhost:3000
```

首次启动会自动创建 `data/app.db` 并写入初始内容，同时把 16 张演示图片复制到 `data/uploads/`。不需要手动执行 SQL。

**管理员初始账号**

| 用户名 | 初始密码 |
|---|---|
| `admin` | `Youth@2026!` |

> **上线前必须修改密码：**
> ```bash
> npm run set-password -- admin "你的强密码（至少 8 位）"
> ```
> 也可在首次初始化前通过环境变量 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 指定初始账号；数据库初始化后这两个变量不再覆盖已有账号。

后台登录地址：<http://localhost:3000/admin/login>。  
登录后修改内容会写入服务器数据库，刷新页面、重启服务、换浏览器访问都能看到最新内容。

---

## 2. 已实现功能

### 2.1 公开站点（7 个页面 + 首页）

| 路径 | 页面 | 主要内容 |
|---|---|---|
| `/` | 首页 | 深蓝主视觉图片轮播、项目成果前置数据板、项目概述、核心研究问题、建设历程、项目视频、团队风采与调研掠影、手写信、项目动态、页脚导航 |
| `/timeline` | 项目历程 | 4 个阶段档案（可扩展），阶段介绍、成果、图片/视频、附件下载；与后台 `项目历程` 数据实时联动 |
| `/research` | 研究体系 | 8 个可切换模块：研究背景、研究目标、研究内容、理论框架、技术路线、研究方法、创新点、多主体协同治理机制；下方为核心研究问题 |
| `/team` | 团队风采 | 成员档案（指导教师/项目负责人/核心成员/团队活动）、调研掠影画廊、团队视频区 |
| `/achievements` | 项目成果 | 分类筛选、搜索、排序、成果卡片、成果详情（封面、简介、状态、核实情况、附件） |
| `/media` | 媒体中心 | 图片分类筛选、大图轮播、缩略图、灯箱放大（键盘切换/Esc 关闭）、视频播放/外部嵌入、文件下载 |
| `/about` | 关于联系 | 项目简介、指导教师与团队、联系方式、愿景说明 |

首页与各内页均由数据库实时读取、服务端渲染；后台修改后公开页立即生效。

其他公开能力：响应式（桌面/平板/手机）、移动导航抽屉、内容滚动显现、无障碍语义与键盘操作、统一深蓝/科技蓝/白色 + 少量金色的视觉体系。

### 2.2 后台管理系统（真实可用）

入口 `/admin/login`，登录后进入 `/admin` 工作台：

- **总览工作台**：内容数量、快捷入口与安全提示。
- **首屏轮播**：增删轮播项、选择/替换图片、替代文本、显示/隐藏、排序。
- **首页版块顺序**：对 8 个首页区块排序与显示/隐藏（成果 → 概述 → 问题 → 历程 → 视频 → 团队 → 手写信 → 动态，可调整）。
- **成果数据 / 核心研究问题**：维护首页数据板（12 项专利相关成果、1 篇 SCI、1 篇中文科技期刊数据库收录论文、1 项团中央课题申报等初始待核实数据）与研究问题。
- **项目成果**：新增/编辑/删除、分类、状态文案、状态类型、核实状态、核心成果标记、封面、附件、排序。初始 4 条均为“待核实”，不包含虚构的作者、专利号、获奖信息。
- **项目历程**：阶段增删改、时间标签、阶段介绍、阶段成果、图片/视频/附件、排序。
- **研究体系**：8 个模块的标题、摘要、正文、要点/对照项、排序。
- **项目动态、手写信、团队成员、团队掠影**：完整编辑、图片关联与排序。
- **媒体库**：上传图片（JPG/PNG/WebP，≤10MB，自动压缩并生成缩略图）、视频（MP4/WebM，≤500MB）、文件（PDF/DOCX/XLSX/PPTX/ZIP，≤50MB）；支持外部视频链接（B 站、YouTube、Vimeo、优酷）；媒体元数据编辑、排序、删除；**被页面引用的媒体禁止直接删除**并返回原因。
- **站点设置**：41 项文案与联系方式（站点名称、首页文案、成果/历程/团队/媒体等页面文案、联系邮箱/电话/地址、页脚等）。
- 所有内容按字段结构化保存，输入即时/点击保存均写入数据库；登录会话失效自动跳回登录页。

> 关于任务书中“编辑网站各页面文件”的能力：为安全与可维护性，本站提供的是**页面内容的结构化编辑**（文字、图片、视频、文件、排序、显隐），而不是在浏览器里编辑源码文件。这避免了远程代码执行与站点被植入脚本的风险；所有页面版式、组件与交互逻辑由代码仓库维护。详见 [docs/01-architecture.md](docs/01-architecture.md)。

### 2.3 初始内容与真实性声明

- 初始统计口径：**12 项专利相关成果、1 篇 SCI 论文、1 篇中文科技期刊数据库收录论文、1 项共青团中央青少年发展课题申报**。全部以“待核实/申报阶段 · 待核实”状态展示；**专利相关成果不写成授权专利，课题申报不写成已立项**。
- 团队成员姓名为空、角色占位；时间节点时间标签为“待核实”；手写信为 3 个扫描件预留位；项目视频初始为空状态（不展示假视频、不放虚假播放按钮）。
- 首页与团队画廊的 16 张图片为 **Unsplash 演示图片**，页面与管理后台均明确标注“演示素材（非项目实拍）”。正式使用前请在后台替换为项目组真实素材。
- 站内初始项目动态为项目当前真实状态（网站建设、资料核实、持续调研）；后续可在后台继续更新。
- 涉及未成年人个人信息、成员照片、手写信原件、原始调研数据时，请先取得授权并脱敏后再上传；公开站点不提供原始调研数据下载。

---

## 3. 技术架构

| 层 | 实现 |
|---|---|
| 框架 | Next.js 15.5.29（App Router）+ React 19，纯 JavaScript（JSX），无额外 UI 依赖 |
| 数据库 | SQLite（better-sqlite3），单文件 `data/app.db`，WAL 模式 |
| 文件存储 | 本地磁盘 `data/uploads/`，通过媒体 API 对外提供（支持缩略图与 Range 视频播放） |
| 认证 | 自定义管理员会话：scrypt 密码哈希 + 数据库会话 + HttpOnly Cookie（`yag_session`）；7 天有效 |
| 图片处理 | sharp：校验魔数/尺寸，重编码为 JPEG 并剥离 EXIF，生成 2560px 主图与 640px 缩略图 |
| 样式 | 复用设计令牌与页面样式 `app/base.css`，增量样式 `app/globals.css`、`app/admin/admin.css` |
| 部署 | `next build` + `next start`；Dockerfile / docker-compose / Nginx 配置见 `deploy/` |

### 3.1 路由与接口

公开路由：`/`、`/timeline`、`/research`、`/team`、`/achievements`、`/achievements/[id]`、`/media`、`/about`。  
后台路由：`/admin/login`、`/admin`。  
管理接口（全部需要管理员 Cookie，变更请求还要求同源）：

```
POST   /api/auth/login | /api/auth/logout      GET /api/auth/me
GET    /api/admin/settings                      PUT /api/admin/settings
GET    /api/admin/{entity}                      POST /api/admin/{entity}
GET/PATCH/DELETE /api/admin/{entity}/{id}
POST   /api/admin/{entity}/reorder
POST   /api/media/upload?kind=image|video|file  POST /api/media/external
GET    /api/media/{id}（?variant=thumb / ?download=1 / Range）
```

`{entity}` 白名单：`hero`、`stats`、`questions`、`timeline`、`research`、`team`、`team-gallery`、`achievements`、`updates`、`letters`、`media`、`home-sections`。

### 3.2 数据库表（自动建表）

`settings`、`users`、`sessions`、`media`、`hero_slides`、`stats`、`research_questions`、`timeline_nodes`、`research_sections`、`team_members`、`team_gallery`、`achievements`、`updates`、`letters`、`home_sections`。  
实体字段与校验白名单见 `lib/entities.js`；查询与装饰见 `lib/content.js`；服务端 CRUD 见 `lib/entities-server.js`。

### 3.3 安全与上传

- 未登录访问 `/admin` 重定向登录页；管理 API 未登录返回 401；变更接口校验同源（Origin/Host）。
- 登录失败按 IP+用户名限流（10 分钟内最多 5 次失败，内存计数，重启清零）。
- 上传限制：图片 10MB（JPEG/PNG/WebP）、视频 500MB（MP4/WebM）、文件 50MB（PDF/DOCX/XLSX/PPTX/ZIP）；按文件头魔数校验，不信任扩展名与 MIME。
- 图片一律重编码为 JPEG 并剥离 EXIF；随机 UUID 文件名，存储于 Web 根目录之外的 `data/uploads/`，经 API 读取。
- 禁止 SVG/HTML/JS/可执行文件上传；外部视频仅允许 B 站、YouTube、Vimeo、优酷白名单域名。
- 响应头：CSP、X-Content-Type-Options、X-Frame-Options、Referrer-Policy、Permissions-Policy。
- 管理端后台渲染所有文本均转义，不使用不受控 HTML。

### 3.4 环境变量

| 变量 | 说明 | 默认 |
|---|---|---|
| `PORT` | 生产启动端口（`next start` 默认 3000） | `3000` |
| `DATA_DIR` | 数据库、uploads、tmp 的根目录 | `<项目>/data` |
| `BACKUP_DIR` | 备份输出目录 | `<项目>/backups` |
| `BACKUP_KEEP` | 备份保留份数 | `14` |
| `COOKIE_SECURE` | HTTPS 部署设为 `true`；本地 HTTP 保持 `false` | `false` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | 仅在首次初始化数据库时作为初始管理员 | `admin` / `Youth@2026!` |

---

## 4. 目录结构

```
youth-ai-governance/
├─ app/
│  ├─ (site)/                 # 7 个公开页面 + 首页（服务端渲染）
│  ├─ admin/                  # 后台布局、登录页、工作台入口、admin.css
│  ├─ api/                    # 认证、实体 CRUD、媒体、设置接口
│  ├─ base.css / globals.css  # 视觉令牌、首页与内页样式
│  └─ layout.js
├─ components/                # 首页 Hero、时间轴、研究模块、媒体画廊、后台 AdminApp 等
├─ lib/                       # db、auth、password、paths、media、content、entities(-server)、seed-data
├─ scripts/                   # seed / backup / set-password / smoke
├─ tests/                     # Playwright 全量端到端测试脚本 e2e-site.cjs（开发/验收用）
├─ seed-assets/               # 16 张初始演示图片（Unsplash，标注为非项目实拍）
├─ deploy/                    # nginx HTTP/HTTPS 示例配置
├─ docs/                      # 架构、首页视觉规范、部署、测试报告与截图
├─ data/                      # 运行数据：app.db、uploads/、tmp/（不要提交到版本库）
├─ backups/                   # 备份产物
├─ prototype/                 # 早期纯前端交互原型（历史设计参考，不参与本站运行）
├─ Dockerfile / docker-compose.yml / .env.example / .dockerignore
└─ next.config.mjs / package.json
```

---

## 5. 常用运维命令

```bash
npm run seed          # 初始化数据库（如尚未初始化）并打印各表数量
npm run backup        # 在线备份 SQLite 数据库与 uploads -> backups/YYYYMMDD-HHmmss/
npm run set-password -- admin "新密码"
npm run smoke         # 部署冒烟测试（页面 200、未登录 401、登录/退出、管理 API）
npm run test:e2e      # 全量浏览器 E2E（需先启动站点，并准备本机 Chrome 或 CHROME_PATH）
npm run test:security # 安全回归（401/403/409、非法上传与外链白名单、CSP 响应头）
```

**备份**：`npm run backup` 会生成 `backups/<时间>/app.db`、`uploads/` 与 `manifest.json`，默认保留最近 14 份。建议用 cron / systemd timer 每天执行，并把 `backups/` 同步到异地或对象存储。  
**恢复**：停止服务 → 用备份中的 `app.db` 覆盖 `data/app.db`，用备份中的 `uploads/` 覆盖 `data/uploads/` → 启动服务。详细步骤见 [docs/03-deployment.md](docs/03-deployment.md)。

> `npm run test:e2e` 默认使用 Windows 上的本机 Chrome 路径，可用 `CHROME_PATH` 指定其他浏览器路径；默认管理员账号为 `admin / Youth@2026!`，可用 `ADMIN_USERNAME` / `ADMIN_PASSWORD` 覆盖。脚本会在测试过程中创建并自动清理“自动化测试”数据，结果写入 `tests/e2e-site-result.json`。详见 [docs/04-test-report.md](docs/04-test-report.md)。

---

## 6. 部署（摘要）

**Docker Compose（推荐）**

```bash
cp .env.example .env        # 修改 ADMIN_PASSWORD；HTTPS 场景将 COOKIE_SECURE 设为 true
docker compose up -d --build
# 站点：http://服务器IP/     后台：/admin/login
```

- `web` 容器运行 Next.js 生产服务，`data`、`backups` 使用命名卷持久化。
- `nginx` 容器反代 `web:3000`，端口 80/443；上传与视频 Range 已关闭代理缓冲并放宽超时。
- 域名解析、ICP 备案（中国大陆服务器）、HTTPS 证书申请与切换见 [docs/03-deployment.md](docs/03-deployment.md)。

**手动部署（非 Docker）**

```bash
npm ci
npm run build
DATA_DIR=/srv/youth-ai/data BACKUP_DIR=/srv/youth-ai/backups \
COOKIE_SECURE=true PORT=3000 npm run start
```

前面放 Nginx（参考 `deploy/nginx.conf` 或 `deploy/nginx.https.conf.example`），用 systemd / PM2 守护进程。HTTPS 下务必设置 `COOKIE_SECURE=true`。

---

## 7. 验证结果

- `npm run build`：通过（Next.js 15.5.29，全部公开页、后台与 API 路由构建成功）。
- Playwright + 本机 Chrome 全量端到端测试：**100/100 通过**。覆盖 7 个公开页面与移动端、登录/错误密码/退出、成果新增-编辑-排序-删除、图片/视频/PDF 上传与公开页呈现、首屏替换及刷新持久化、首页版块排序、站点设置、媒体清理、未登录 401 等；无页面 JS 错误、无 5xx 响应。
- `npm run smoke`：**15/15 通过**（部署冒烟检查）。
- `npm run test:security`：**9/9 通过**（未登录 401、跨站 403、引用媒体删除 409、非法类别 400、外链白名单、SVG 伪装图片拒绝、CSP/nosniff 响应头）。
- 测试截图：`docs/screenshots/site/`（首页、7 个内页、后台登录/工作台/成果/媒体/首屏、手机端等）。
- 完整记录见 [docs/04-test-report.md](docs/04-test-report.md)。

---

## 8. 已知边界与后续建议

- SQLite 为单机单写模型，当前部署形态为**单实例**；若未来需要多实例/高并发，迁移 PostgreSQL + 对象存储（S3/OSS/COS）。
- 视频上传后**不转码**，仅接受浏览器可直接播放的 MP4/WebM；建议上传前转码为 H.264/AAC MP4 或 VP9/Opus WebM。
- 登录限流计数在内存中，重启后清零；如需分布式防护可在 Nginx/网关层追加限流。
- 不提供邮箱找回密码、双因素认证、多语言与在线页面排版器；“页面文件编辑”按结构化内容维护实现。
- 初始演示图片来自 Unsplash，属于演示素材，不代表项目实拍；正式评审与公开传播前请替换为经确认的真实图片。
- 手写信与项目视频的审核、授权与脱敏流程需要项目组自行落实；前台已提供授权提示与空状态，不虚构内容。

---

## 9. 许可与素材

- 项目代码仅用于本项目展示与维护；第三方依赖遵循各自许可。
- `seed-assets/` 与 `prototype/home/assets/demo/` 中 16 张演示图片来自 Unsplash（Unsplash License，不要求署名）；仅作版式演示，不表示与项目存在关联。
- 早期 `prototype/` 目录为设计阶段原型（含 4 张原创 SVG 视觉占位与演示后台），**正式站点不加载也不依赖该目录**。

---

## 10. 相关文档

- [docs/01-architecture.md](docs/01-architecture.md)：实现架构、数据模型、接口、安全设计
- [docs/02-homepage-visual-spec.md](docs/02-homepage-visual-spec.md)：首页与内页视觉规范（V1.0 实现版）
- [docs/03-deployment.md](docs/03-deployment.md)：Docker / 手动部署、HTTPS、备份与恢复
- [docs/04-test-report.md](docs/04-test-report.md)：构建与端到端测试报告

---

## 11. 静态发布（GitHub Pages / 任意静态托管）

公开展示可零成本托管在 GitHub Pages：`gh-pages` 分支保存的是本仓库 `app/(site)` 公开页面导出的纯静态产物（HTML + CSS + JS + 图片），不休眠、不扣点、无水印。

### 11.1 本地构建静态产物

前提：本地已有 `data/app.db` 与 `data/uploads/`（实际文案与配图），然后执行：

```bash
npm run build:static
# 等价于 STATIC_EXPORT=1 STATIC_BASE_PATH=/youth-ai-governance next build + 产物后处理
```

脚本 `scripts/build-static.mjs` 会依次完成：

1. 以 `STATIC_EXPORT=1` 运行 `next build`（`output: 'export'`），只构建公开页面；`app/api/**` 与 `app/admin/**` 已改名为 `*.server.js`，仅在服务端模式（`pageExtensions` 含 `server.js`）下生效，不进入静态导出；
2. 把 `data/uploads/` 复制为 `out/uploads/`；
3. 把页面里的 `/api/media/<id>`（含 `?variant=thumb`、`?download=1`）改写为 `<basePath>/uploads/<文件名>`；
4. 写入 `out/.nojekyll`（避免 GitHub Pages 忽略 `_next` 目录）与 `out/admin/index.html`（静态版后台说明页）。

部署在自有域名根目录时：`STATIC_BASE_PATH="" npm run build:static`。

### 11.2 发布到 GitHub Pages

```bash
# 将 out/ 目录推到 gh-pages 分支（在仓库外另建临时目录，避免污染 main 工作区）
mkdir ../gh-pages-publish && cp -r out/. ../gh-pages-publish/
cd ../gh-pages-publish && git init -b gh-pages && git add -A -f && git commit -m "publish static site"
git remote add origin https://github.com/qingqq288/youth-ai-governance.git
git push --force origin gh-pages
```

仓库 Settings → Pages → Source 选择 `Deploy from a branch` → `gh-pages` / `/ (root)`，保存后访问：

**https://qingqq288.github.io/youth-ai-governance/**

### 11.3 两种运行模式的区别

| 能力 | 服务端模式（`npm run build && npm start`） | 静态模式（`npm run build:static`） |
|---|---|---|
| 公开页面 | 实时读取 SQLite | 构建时预渲染为 HTML |
| 管理后台 / 上传 / 登录 | 可用（`/admin`） | 不包含（`/admin` 为说明页） |
| 修改内容 | 后台在线改，立即生效 | 改本地 `data/app.db` 或后台改完后重新 `build:static` 并推送 `gh-pages` |
| 托管成本 | 需要服务器 | GitHub Pages 免费、不休眠 |

> 静态模式下 `app/(site)/layout.js` 通过 `connection()` 在运行时保持动态渲染；`STATIC_EXPORT=1` 时跳过该调用以便预渲染（Next 要求路由段配置为字面量，不能用条件表达式导出 `dynamic`）。
