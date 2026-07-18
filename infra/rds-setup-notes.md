# RDS MySQL Setup Notes

## 1. Create RDS Instance

- Engine: **MySQL 8.0**
- Template: **Free tier**
- DB instance identifier: `student-profile-db`
- Master username: `admin`
- Master password: (choose a strong one)
- Instance class: `db.t3.micro` (free tier eligible)
- Storage: 20 GB gp2 (free tier)
- **Public access: No** (EC2 will reach it privately)
- VPC: same VPC as your EC2 instance
- Create a new security group, e.g. `rds-sg`

## 2. Security Group for RDS

The RDS security group should allow **inbound MySQL (port 3306)** only from the
EC2 security group (not a CIDR range):

| Type | Protocol | Port | Source |
|---|---|---|---|
| MySQL/Aurora | TCP | 3306 | EC2 Security Group ID (`sg-xxxxxxxx`) |

This means only your EC2 instance can reach MySQL — not the open internet.

## 3. Create the Application Database and User

Connect from EC2 (where MySQL client is available):

```bash
# On EC2
mysql -h <RDS-ENDPOINT> -u admin -p

# Inside MySQL shell:
CREATE DATABASE IF NOT EXISTS studentdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'appuser'@'%' IDENTIFIED BY 'apppassword';
GRANT ALL PRIVILEGES ON studentdb.* TO 'appuser'@'%';
FLUSH PRIVILEGES;
EXIT;
```

## 4. Run Migrations

```bash
# From EC2, inside the cloned repo
cd student-profile-app

mysql -h <RDS-ENDPOINT> -u appuser -papppassword studentdb \
  < backend/src/db/migrations/001_init_tables.sql

mysql -h <RDS-ENDPOINT> -u appuser -papppassword studentdb \
  < backend/src/db/migrations/002_procedures_triggers.sql
```

Verify stored procedures were created:

```sql
SHOW PROCEDURE STATUS WHERE Db = 'studentdb';
SHOW TRIGGERS FROM studentdb;
```

## 5. Update Backend .env on EC2

```
DB_HOST=<your-rds-endpoint>.rds.amazonaws.com
DB_PORT=3306
DB_NAME=studentdb
DB_USER=appuser
DB_PASSWORD=apppassword
```

Restart PM2 after changing .env:
```bash
pm2 restart student-api
```
