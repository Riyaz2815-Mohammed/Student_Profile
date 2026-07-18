# EC2 Setup Notes — Student Profile App Backend

## 1. Launch EC2 Instance

- AMI: Amazon Linux 2023 (or Ubuntu 22.04 LTS)
- Instance type: `t2.micro` (free tier) or `t3.micro`
- Key pair: create or select an existing one
- Storage: 8 GB (default is fine)

## 2. Security Group Rules

| Type | Protocol | Port | Source |
|---|---|---|---|
| SSH | TCP | 22 | Your IP only (`x.x.x.x/32`) |
| HTTP | TCP | 80 | `0.0.0.0/0` |
| HTTPS | TCP | 443 | `0.0.0.0/0` |
| Custom TCP | TCP | 3001 | `0.0.0.0/0` (dev only; remove in prod) |

## 3. Install Node.js (Amazon Linux 2023)

```bash
# Connect via SSH
ssh -i your-key.pem ec2-user@<EC2-PUBLIC-IP>

# Install Node.js 20.x
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs

# Verify
node -v && npm -v
```

## 4. Clone and Configure

```bash
# Install git
sudo dnf install -y git

# Clone your repo
git clone https://github.com/YOUR_USERNAME/student-profile-app.git
cd student-profile-app/backend

# Install dependencies
npm install

# Create .env from template
cp .env.example .env
nano .env
# Set DB_HOST to your RDS endpoint
# Set JWT_SECRET to a long random string
```

## 5. Run with PM2 (survives reboots)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start the backend
pm2 start src/server.js --name student-api

# Save PM2 process list so it restarts after reboot
pm2 save
pm2 startup  # follow the output command to register as system service
```

## 6. (Optional) Nginx Reverse Proxy on Port 80

```bash
sudo dnf install -y nginx

sudo nano /etc/nginx/conf.d/student-api.conf
```

Paste:
```nginx
server {
    listen 80;
    server_name _;  # replace with your domain if you have one

    location /api/ {
        proxy_pass         http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection keep-alive;
        proxy_set_header   Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo systemctl enable nginx
sudo systemctl start nginx
```

Now your frontend calls `http://<EC2-PUBLIC-IP>/api/` instead of port 3001.
