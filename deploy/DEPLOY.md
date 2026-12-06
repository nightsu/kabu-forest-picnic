# 腾讯云轻量应用服务器部署指南（Ubuntu 24.04 LTS）

待 `ethan-snacks.top` ICP 备案通过后，按以下顺序即可上线完整前后端（同域 HTTPS + MiniMax 个性化语音缓存）。

## 1. 准备工作（腾讯云控制台）

1. **域名解析**：在腾讯云 DNS 添加两条 `A` 记录，均指向服务器公网 IP `62.234.60.181`：
   - 主机记录 `@` → `62.234.60.181`
   - 主机记录 `www` → `62.234.60.181`
2. **防火墙放行**：轻量应用服务器防火墙确认开放 `22`（SSH）、`80`（HTTP）、`443`（HTTPS）。

## 2. 服务器环境初始化

SSH 登录服务器后执行：

```bash
sudo apt update && sudo apt install -y curl git nginx certbot python3-certbot-nginx

# 安装 Node.js 24 LTS
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
node -v
```

## 3. 拉取代码并构建

```bash
sudo mkdir -p /opt/kabu-forest-picnic
sudo chown -R "$USER":"$USER" /opt/kabu-forest-picnic

git clone https://github.com/nightsu/kabu-forest-picnic.git /opt/kabu-forest-picnic
cd /opt/kabu-forest-picnic
git checkout feat/personalized-voice-backend

npm ci
npm run build
```

创建缓存目录与密钥配置：

```bash
mkdir -p /opt/kabu-forest-picnic/data/tts-cache
cp /opt/kabu-forest-picnic/.env.example /opt/kabu-forest-picnic/.env.local
nano /opt/kabu-forest-picnic/.env.local
```

在 `.env.local` 中填入：

```ini
MINIMAX_API_KEY=你的真实Key
MINIMAX_ONLINE_TTS_MODEL=speech-2.8-turbo
TTS_HOST=127.0.0.1
TTS_PORT=8787
TTS_MAX_NEW_NAMES_PER_IP_DAY=5
TTS_MAX_DAILY_SYNTHESES=500
```

确保目录权限归 `www-data` 可读写：

```bash
sudo chown -R www-data:www-data /opt/kabu-forest-picnic/data
sudo chmod 640 /opt/kabu-forest-picnic/.env.local
sudo chown root:www-data /opt/kabu-forest-picnic/.env.local
```

## 4. 启动语音后端服务（systemd）

```bash
sudo cp /opt/kabu-forest-picnic/deploy/kabu-tts.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now kabu-tts
sudo systemctl status kabu-tts

# 本地自检
curl http://127.0.0.1:8787/api/health
```

## 5. 配置 Nginx 与免费 HTTPS 证书

1. 先临时申请证书（避免 Nginx 配置引用还不存在的 pem 文件报错）：

```bash
sudo certbot certonly --nginx -d ethan-snacks.top -d www.ethan-snacks.top
```

2. 安装站点配置并重载 Nginx：

```bash
sudo cp /opt/kabu-forest-picnic/deploy/nginx.ethan-snacks.top.conf /etc/nginx/sites-available/ethan-snacks.top
sudo ln -sf /etc/nginx/sites-available/ethan-snacks.top /etc/nginx/sites-enabled/ethan-snacks.top
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

3. 打开 `https://ethan-snacks.top` 验证：填写孩子小名 -> 点击“确认出发” -> 即可听到带孩子名字的森林问候语！

## 日常更新命令

```bash
cd /opt/kabu-forest-picnic
git pull
npm ci && npm run build
sudo systemctl restart kabu-tts
```
