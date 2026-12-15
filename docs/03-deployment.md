# 部署与运维说明

> 适用版本：项目数字展厅 V1.0（Next.js 15 + SQLite + 本地文件存储）。  
> 运行形态：单实例 Node.js 进程 + 一个持久化数据目录 + 一个备份目录。  
> 生产建议：Linux 服务器（国内服务器需完成域名 ICP 备案）+ Docker Compose（推荐）或 Node + systemd + Nginx。

---

## 1. 环境与端口

| 项 | 要求 |
|---|---|
| 域名 | 已完成 DNS 解析；中国大陆服务器需 ICP 备案；HTTPS 证书（Let's Encrypt / 云厂商证书） |
| 服务器 | Linux x86_64/arm64，≥ 2 核 2GB 内存（视频上传较多时建议 ≥4GB），磁盘按素材量预留 |
| 软件（手动部署） | Node.js 22 LTS、npm 10+、Nginx；构建原生模块需常规编译工具（`better-sqlite3` / `sharp` 提供预编译包，缺失时会回退编译） |
| 端口 | 公网仅开放 80/443；Next.js 监听 3000，不直接暴露公网 |
| Docker 部署 | Docker Engine 24+ 与 Docker Compose v2 |

**持久化目录**

| 路径 | 内容 | 必须持久化 |
|---|---|---|
| `DATA_DIR`（容器内 `/app/data`） | `app.db`、`app.db-wal`、`app.db-shm`、`uploads/`、`tmp/` | **是** |
| `BACKUP_DIR`（容器内 `/app/backups`） | 备份目录 `YYYYMMDD-HHmmss/` | **是**（建议另存异地） |
| 项目其余文件 | 代码、`node_modules`、`.next` | 否（可重新构建） |

---

## 2. 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `PORT` | 否 | `3000` | `next start` 监听端口（Compose 中固定 3000） |
| `DATA_DIR` | 生产建议 | `<cwd>/data` | SQLite 与上传文件的根目录；**必须用绝对路径** |
| `BACKUP_DIR` | 生产建议 | `<cwd>/backups` | 备份根目录；**必须用绝对路径** |
| `BACKUP_KEEP` | 否 | `14` | 保留最近 N 份备份 |
| `COOKIE_SECURE` | HTTPS 必填 | `false` | HTTPS 部署设为 `true`，使会话 Cookie 带 Secure |
| `ADMIN_USERNAME` | 否 | `admin` | 仅首次初始化数据库时生效 |
| `ADMIN_PASSWORD` | 强烈建议首次设置 | `Youth@2026!` | 仅首次初始化数据库时生效；至少 8 位，建议 16 位以上随机密码 |
| `TZ` | 否 | 系统时区 | 建议 `Asia/Shanghai`（影响脚本日志与备份目录命名） |
| `BASE_URL` | 仅冒烟脚本 | `http://127.0.0.1:3000` | `npm run smoke` 的站点地址 |

`.env.example` 提供了上述配置模板；`.env` 含密码，**不要提交到版本库**（已在 `.gitignore`/`.dockerignore` 中排除；如未使用 git，请勿把 `.env` 放进公开压缩包）。

---

## 3. 本地快速启动

```bash
cd youth-ai-governance
npm install
npm run dev            # 开发：http://localhost:3000
# 或生产预览
npm run build
npm run start
```

首次启动自动建库与写入 16 张演示图到 `data/uploads/`。初始管理员 `admin / Youth@2026!`。

**首次上线前必须修改密码：**

```bash
npm run set-password -- admin "新的强密码"
```

> 若数据库已经初始化，再修改 `ADMIN_PASSWORD` 环境变量不会改变现有密码；请使用 `set-password` 脚本（或登录后台后按需改密）。改密会同时清除该账号现有会话。

---

## 4. 手动部署（Linux + systemd + Nginx）

### 4.1 准备代码与依赖

```bash
sudo mkdir -p /srv/youth-ai /srv/youth-ai-data /srv/youth-ai-backups
# 将项目代码放到 /srv/youth-ai（不含 node_modules/.next/data/backups/.env）
cd /srv/youth-ai
npm ci --no-audit --no-fund
```

### 4.2 配置环境变量

创建 `/srv/youth-ai/.env`（仅 root / 运行用户可读，权限 600）：

```ini
NODE_ENV=production
PORT=3000
DATA_DIR=/srv/youth-ai-data
BACKUP_DIR=/srv/youth-ai-backups
COOKIE_SECURE=true
BACKUP_KEEP=14
TZ=Asia/Shanghai

# 仅首次初始化数据库时生效
ADMIN_USERNAME=admin
ADMIN_PASSWORD=请替换为足够长的随机强密码
```

> 如果 `DATA_DIR` 目录尚不存在，首次启动时会自动创建；也可提前创建并确保运行用户可写。

### 4.3 构建

```bash
cd /srv/youth-ai
npm run build
```

### 4.4 systemd 服务

`/etc/systemd/system/youth-ai.service`：

```ini
[Unit]
Description=Youth AI Governance Digital Showroom (Next.js)
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/srv/youth-ai
EnvironmentFile=/srv/youth-ai/.env
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5
# 如果 npm 路径不同，请用 `which npm` 的结果替换，例如 /usr/local/bin/npm
# 也可直接：ExecStart=/usr/bin/node node_modules/next/dist/bin/next start -p 3000

[Install]
WantedBy=multi-user.target
```

```bash
sudo chown -R www-data:www-data /srv/youth-ai-data /srv/youth-ai-backups
sudo systemctl daemon-reload
sudo systemctl enable --now youth-ai
sudo systemctl status youth-ai
```

> `scripts/seed.mjs`、`backup.mjs`、`set-password.mjs` 依赖工作目录与 `DATA_DIR`。手动执行时请在 `/srv/youth-ai` 下带环境变量运行：
> `sudo -u www-data env DATA_DIR=/srv/youth-ai-data BACKUP_DIR=/srv/youth-ai-backups npm run backup`

### 4.5 Nginx 反向代理

参考 `deploy/nginx.conf`（HTTP）与 `deploy/nginx.https.conf.example`（HTTPS）。关键点：

- `client_max_body_size 520m;`（允许 500MB 视频）
- `proxy_request_buffering off; proxy_buffering off;`（大文件上传与视频 Range 播放）
- `proxy_read_timeout 3600s; proxy_send_timeout 3600s;`
- 转发 `Host`、`X-Forwarded-Host`、`X-Forwarded-Proto`，保证同源校验与 HTTPS 判断正确
- `proxy_pass http://127.0.0.1:3000;`

```bash
sudo cp deploy/nginx.conf /etc/nginx/conf.d/youth-ai.conf
# 将 server_name 改为你的域名
sudo nginx -t && sudo systemctl reload nginx
```

### 4.6 HTTPS

使用 Certbot（webroot 或 nginx 插件）获取证书，然后将 `deploy/nginx.https.conf.example` 中的域名与证书路径改成实际值，覆盖 `/etc/nginx/conf.d/youth-ai.conf`，并在 `.env` 中将 `COOKIE_SECURE=true` 后重启应用。示例（webroot）：

```bash
sudo apt install certbot
sudo certbot certonly --webroot -w /var/www/certbot -d example.com -d www.example.com
# 证书通常位于 /etc/letsencrypt/live/example.com/
sudo nginx -t && sudo systemctl reload nginx
```

自动续期由 `certbot renew` 的 systemd timer 完成（安装 certbot 时通常自动创建）；续期后执行 `nginx -s reload` 钩子（可在 `/etc/letsencrypt/renewal-hooks/deploy/` 中放置 reload 脚本）。

---

## 5. Docker Compose 部署

仓库提供：`Dockerfile`、`docker-compose.yml`、`.dockerignore`、`deploy/nginx.conf`、`deploy/nginx.https.conf.example`、`.env.example`。  
**说明**：当前交付环境未实际执行 Docker 构建；配置文件按本机已验证的 `next start` 方式编写，首次在服务器使用请先按下文验证。Next.js 不再使用 `output: standalone`，镜像中保留完整 `node_modules` 与 `.next`。

### 5.1 首次启动

```bash
cd youth-ai-governance
cp .env.example .env
# 编辑 .env：
#   ADMIN_PASSWORD=强密码（仅首次建库生效）
#   COOKIE_SECURE=false（尚未启用 HTTPS 时）
docker compose up -d --build
docker compose ps
```

- `web`：Next.js 生产服务（容器内 3000），命名卷 `app-data` → `/app/data`、`app-backups` → `/app/backups`。
- `nginx`：`nginx:1.27-alpine`，映射 80/443；挂载 `deploy/nginx.conf`、`deploy/certbot/www`、`deploy/certbot/conf`；等待 `web` healthcheck 通过后启动。
- 首次启动会自动初始化数据库、管理员与演示素材（写入 `app-data` 卷）。

验证：

```bash
curl -I http://服务器IP/
docker compose logs -f web
```

登录 `http://服务器IP/admin/login`，立即修改默认密码（在容器内运行）：

```bash
docker compose exec web node scripts/set-password.mjs admin "新的强密码"
```

### 5.2 启用 HTTPS 的步骤

1. **DNS/备案**：域名解析到服务器；中国大陆服务器完成 ICP 备案；云安全组放行 80/443。
2. **先以 HTTP 启动**（`deploy/nginx.conf`），确认域名可访问。
3. **申请证书**（webroot 挂载点为 `deploy/certbot/www`，需对宿主机目录可写）：

```bash
docker run --rm \
  -v "$PWD/deploy/certbot/www:/var/www/certbot" \
  -v "$PWD/deploy/certbot/conf:/etc/letsencrypt" \
  certbot/certbot certonly --webroot -w /var/www/certbot \
  -d your.domain.com --email you@example.com --agree-tos --no-eff-email
```

   > 若使用 `www` 子域，请一并加入 `-d www.your.domain.com`。
4. **替换 Nginx 配置**：将 `deploy/nginx.https.conf.example` 复制为 `deploy/nginx.conf`，替换全部 `example.com` 为实际域名（证书目录 `/etc/letsencrypt/live/<域名>/…` 也需匹配）。
5. **设置安全 Cookie**：`.env` 中 `COOKIE_SECURE=true`，然后：
   ```bash
   docker compose up -d --force-recreate web nginx
   ```
6. 访问 `https://your.domain.com` 验证；`http://` 应 301 到 HTTPS。
7. 续期：配置 Certbot 定时任务（宿主机 cron 或 certbot 容器），续期后执行 `docker compose exec nginx nginx -s reload`。

> 当前 Nginx 挂载 `deploy/certbot/conf` 为只读；certbot 需要写入时，请通过上面的独立容器挂载同一宿主机目录（rw）完成签发/续期，Nginx 容器再只读使用。

### 5.3 数据卷、备份与恢复

数据卷名为 `<项目名>_app-data`、`<项目名>_app-backups`（由 Compose 项目名决定）。查看：

```bash
docker volume ls | grep -E 'app-data|app-backups'
```

**备份**（在 `web` 容器内执行，写入 `/app/backups`）：

```bash
docker compose exec web npm run backup
```

**宿主机定时备份示例**（crontab）：

```cron
15 3 * * * cd /srv/youth-ai-governance && docker compose exec -T web npm run backup >> /var/log/youth-ai-backup.log 2>&1
30 3 * * * rsync -az /srv/youth-ai-governance/backups/ backup@offsite:/backup/youth-ai/   # 示例：异地同步
```

如直接使用命名卷，可先用临时容器或 `docker cp` 将 `/app/backups` 复制到宿主机再同步；更推荐将备份卷映射到宿主机路径（修改 `docker-compose.yml` 的 `app-backups` 挂载）以便运维。

**恢复（Compose）**：

```bash
docker compose stop web
# 将备份解压/复制到 app-data 卷：需要 app.db 与 uploads/
docker run --rm -v youth-ai-governance_app-data:/target -v "$PWD/backups/20260101-031500":/bak alpine \
  sh -c "rm -rf /target/app.db /target/app.db-wal /target/app.db-shm /target/uploads && cp /bak/app.db /target/ && cp -r /bak/uploads /target/"
docker compose start web
```

> 卷名前缀以 `docker volume ls` 实际结果为准。恢复后登录后台抽查内容与媒体，并再次确认目录所有者（容器用户 UID 1001）可写。

### 5.4 手动部署的备份与恢复

```bash
# 备份（建议每日 cron；需与运行环境一致的 DATA_DIR/BACKUP_DIR）
cd /srv/youth-ai
DATA_DIR=/srv/youth-ai-data BACKUP_DIR=/srv/youth-ai-backups npm run backup

# 恢复
systemctl stop youth-ai
rm -f /srv/youth-ai-data/app.db-wal /srv/youth-ai-data/app.db-shm
cp /srv/youth-ai-backups/<时间戳>/app.db /srv/youth-ai-data/app.db
rm -rf /srv/youth-ai-data/uploads && cp -r /srv/youth-ai-backups/<时间戳>/uploads /srv/youth-ai-data/uploads
systemctl start youth-ai
```

**RPO/RTO 建议**：每日备份可使数据丢失窗口 ≤24 小时；恢复通常 <30 分钟。若需要更小 RPO，可提高备份频率并将备份同步到异地/对象存储。请至少每季度执行一次恢复演练（在测试环境）。

---

## 6. 上线检查清单

- [ ] 已修改默认管理员密码（`set-password`），未将初始密码公开
- [ ] `.env` 权限 600，未提交到版本库；代码包中不含真实密码
- [ ] HTTPS 证书有效，HTTP 301 跳转 HTTPS，`COOKIE_SECURE=true`
- [ ] 域名解析、ICP 备案（中国大陆）已完成
- [ ] 防火墙仅开放 22/80/443（或按需），3000 未直接暴露公网
- [ ] `DATA_DIR`、`BACKUP_DIR` 位于持久化卷/独立磁盘，权限正确
- [ ] 已配置每日备份 + 异地副本，并完成一次恢复演练
- [ ] 已替换演示图片为项目真实素材（或确认页面标注“演示素材”符合当前使用场景）
- [ ] 已上传/核实成果、成员、历程、手写写信等真实资料；未核实内容保留“待核实”
- [ ] 未成年人个人信息、成员照片、手写信已取得授权并脱敏
- [ ] 管理后台仅项目管理员可访问；不在公共场合展示管理员账号密码
- [ ] 已执行 `npm run smoke`（或 `BASE_URL=https://域名 npm run smoke`）并全部通过
- [ ] 浏览器访问首页、7 个内页与移动端无报错；上传一张测试图片确认持久化后清理

---

## 7. 升级与回滚

1. 备份（`npm run backup` 或 `docker compose exec web npm run backup`）。
2. 拉取/解压新代码，保留 `.env`、`DATA_DIR`、`BACKUP_DIR`。
3. `npm ci && npm run build`（或 `docker compose build --no-cache web && docker compose up -d`）。
4. 启动后检查 `npm run smoke`、首页与后台；数据库结构当前通过 `CREATE TABLE IF NOT EXISTS` 自动创建，如未来新增列需手工迁移或编写迁移脚本。
5. 若异常：停服务，回滚代码并恢复升级前备份的数据目录。

---

## 8. 故障排查

| 现象 | 排查方向 |
|---|---|
| 500 错误、页面空白 | 查看 `journalctl -u youth-ai` 或 `docker compose logs web`；确认 `DATA_DIR` 可写、`app.db` 完整 |
| 登录后刷新又回登录页 | HTTPS 下是否设置 `COOKIE_SECURE=true`；反向代理是否正确转发 `Host`/`X-Forwarded-Proto` |
| 登录提示同源/403 | 确认访问地址与 Nginx 转发 Host 一致；不要用多域名混用会话 |
| 上传报 413 | Nginx `client_max_body_size` 需 ≥520m；确认 Next/反向代理超时与 `proxy_request_buffering off` |
| 大视频上传中断 | 检查 Nginx 超时、磁盘空间、电源/网络；上传限制 500MB/个；建议转码为 MP4(H.264/AAC) |
| 视频不能播放 | 浏览器需支持 H.264/AAC MP4 或 VP9/Opus WebM；上传后未转码，部分编码（如 HEVC）可能不兼容 |
| 图片不显示 | 检查 `/api/media/{id}` 是否 200；数据库 media 记录是否存在；uploads 文件是否被误删；查看恢复记录 |
| 媒体删除 409 | 该媒体正被首页轮播/成果封面/团队/历程/手写信/附件引用；先在对应内容中解除引用 |
| 备份失败 | 确认 `BACKUP_DIR` 可写、磁盘余量；Compose 中确认在 `web` 容器内执行 |
| 数据目录误指 | 所有脚本须在项目目录运行或显式设置 `DATA_DIR` 绝对路径；曾在 workspace 根误建 `data` 副本，需避免 |

---

## 9. 安全与非功能边界

- 本部署为**单实例**，SQLite 与登录限流（内存）不支持多实例共享。需要水平扩展时迁移 PostgreSQL + 对象存储 + 外部会话/限流。
- 不提供 WAF、漏洞扫描、邮件找回密码、双因素认证；如需合规要求可在网关/云服务层补充。
- 所有上传统一进入 `data/uploads/`，请把该目录和数据库纳入备份与访问控制；不要将 `data/` 放到 Web 静态目录。
- 默认 CSP 允许 `unsafe-inline`（Next.js 内联脚本与样式需要），但禁止内联事件/未授权外链脚本；如需更严格 CSP 可在后续引入 nonce。
- Docker 配置在交付前未于本机实际构建验证；生产首次部署请按 §5 与 §6 检查，如遇镜像构建问题可回退手动部署方案（已在本机验证）。
