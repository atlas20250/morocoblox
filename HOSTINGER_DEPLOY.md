# Hosting MarocBlox on Hostinger

Because **MarocBlox** includes real-time online multiplayer (WebSockets) so players in Boston and Michigan can race live together, choose **Hostinger VPS** (Ubuntu).

> **Important:** Hostinger's standard shared/managed Web & Cloud Node.js hosting does **not** allow incoming WebSocket connections, so live online rooms will not work there. Use a **Hostinger VPS** plan for full online play.

No API keys or external database are needed.

## 1. Install Node.js 22, Nginx, and PM2

Connect to your Hostinger VPS via SSH and run:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx certbot python3-certbot-nginx
sudo npm install -g pm2
```

## 2. Upload the project and build

Upload your MarocBlox project folder (or clone it from GitHub) to `/var/www/marocblox`, then build it:

```bash
cd /var/www/marocblox
npm install
npm run build
```

## 3. Start the server with PM2

```bash
NODE_ENV=production PORT=3000 pm2 start npm --name marocblox -- start
pm2 save
pm2 startup
```

Check that it is running:

```bash
curl http://localhost:3000/api/health
# Expected: {"ok":true,"activeRooms":0}
```

## 4. Configure Nginx (with WebSocket support)

Create `/etc/nginx/sites-available/marocblox` (replace `yourdomain.com` with your domain):

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }
}
```

Enable it and reload Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/marocblox /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 5. Turn on HTTPS (SSL)

Point your domain's `A` record to your VPS IP address in Hostinger DNS, then run:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot enables HTTPS (`https://` and secure `wss://` WebSockets) automatically so you can share `https://yourdomain.com` with friends in Boston and Michigan!

## Updating later

After uploading new code:

```bash
cd /var/www/marocblox
npm install
npm run build
pm2 restart marocblox
```
