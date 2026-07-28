# Geranoprime Production Deployment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deploy the current static Next.js site to the supplied EC2 instance at `geranoprime.com`, configure Cloudflare web and inbound-email services, authenticate the domain in Brevo, and prepare Gmail to send as `support@geranoprime.com` through Brevo SMTP.

**Architecture:** Build the static export locally and publish it atomically to an Nginx document root on EC2. Point Cloudflare DNS at the origin, issue a public origin certificate, then enable the Cloudflare proxy with Full (strict) TLS. Use Cloudflare Email Routing for inbound mail to Gmail and Brevo DKIM/DMARC-authenticated SMTP for outbound mail; pause whenever Gmail requires the owner to click a verification link.

**Tech Stack:** Next.js 14 static export, Nginx, Ubuntu/Amazon Linux discovery, Let's Encrypt/Certbot, Cloudflare DNS/zone settings/Email Routing APIs, Brevo Domains and Senders APIs, Gmail “Send mail as”.

---

### Task 1: Capture the baseline and establish safe server access

**Files:**
- Read: `package.json`
- Read: `next.config.mjs`
- Read: `docs/HANDOFF.md`
- Modify: Windows ACL on `C:\Users\app\Desktop\新建文件夹\geranoprime-web-key.pem`

- [ ] **Step 1: Confirm the repository baseline**

Run:

```powershell
git status --short
npm ci
npm run build
```

Expected: clean committed source plus only this deployment plan as a local addition, and a successful static export containing 156 generated routes, including 140 product-family routes backed by 476 committed WebP product images.

- [ ] **Step 2: Inspect dependency risk without changing versions**

Run:

```powershell
npm audit --omit=dev
npm audit
```

Expected: capture the affected packages, exploit conditions, and whether production static output is exposed.

- [ ] **Step 3: Restrict the private-key ACL**

Run:

```powershell
$key = 'C:\Users\app\Desktop\新建文件夹\geranoprime-web-key.pem'
icacls $key /inheritance:r
icacls $key /grant:r "$($env:USERNAME):(R)"
```

Expected: only the current Windows user and required system principals can read the key; OpenSSH no longer reports “UNPROTECTED PRIVATE KEY FILE”.

- [ ] **Step 4: Discover the EC2 SSH account**

Try non-interactive connections for `ubuntu`, `ec2-user`, `admin`, and `debian`:

```powershell
ssh -o BatchMode=yes -o ConnectTimeout=8 -o StrictHostKeyChecking=accept-new -i $key ubuntu@18.145.237.182 "id && uname -a"
```

Expected: exactly one account authenticates with the supplied key.

- [ ] **Step 5: Audit the origin before changes**

Run remotely:

```sh
cat /etc/os-release
df -h /
sudo ss -lntup
sudo systemctl --no-pager --type=service --state=running
sudo nginx -T
```

Expected: identify the OS/package manager, active ports, existing web configuration, and any resources that must be preserved.

### Task 2: Validate Cloudflare and Brevo authority and snapshot current state

**Files:**
- No repository files modified.

- [ ] **Step 1: Verify the Cloudflare token and resolve identifiers**

Call:

```text
GET https://api.cloudflare.com/client/v4/user/tokens/verify
GET https://api.cloudflare.com/client/v4/zones?name=geranoprime.com
```

Expected: token active; resolve the exact zone ID and account ID.

- [ ] **Step 2: Snapshot relevant Cloudflare state**

Read and retain in task output:

```text
GET /zones/{zone_id}/dns_records
GET /zones/{zone_id}/settings/ssl
GET /zones/{zone_id}/settings/always_use_https
GET /zones/{zone_id}/settings/min_tls_version
GET /zones/{zone_id}/email/routing
GET /zones/{zone_id}/email/routing/dns
GET /zones/{zone_id}/email/routing/rules
GET /accounts/{account_id}/email/routing/addresses
```

Expected: no unrelated DNS or routing rule is overwritten.

- [ ] **Step 3: Verify the Brevo API key and SMTP availability**

Call:

```text
GET https://api.brevo.com/v3/account
GET https://api.brevo.com/v3/senders/domains/geranoprime.com
GET https://api.brevo.com/v3/senders
```

Expected: account API access works; record relay hostname, port, SMTP username, current domain state, and any existing sender.

### Task 3: Deploy the static site to the EC2 origin

**Files:**
- Build output: `out/`
- Create remotely: `/etc/nginx/sites-available/geranoprime.com`
- Create remotely: `/var/www/geranoprime.com/releases/<UTC timestamp>/`
- Create remotely: `/var/www/geranoprime.com/current` symlink

- [ ] **Step 1: Install only required origin packages**

For Ubuntu/Debian:

```sh
sudo apt-get update
sudo apt-get install -y nginx certbot python3-certbot-nginx
```

For Amazon Linux:

```sh
sudo dnf install -y nginx certbot python3-certbot-nginx
```

Expected: Nginx and Certbot installed without removing existing packages.

- [ ] **Step 2: Package and upload the verified export**

Run locally:

```powershell
tar -C out -czf geranoprime-static.tar.gz .
scp -i $key geranoprime-static.tar.gz $sshUser@18.145.237.182:/tmp/
```

Expected: archive uploaded; local and remote SHA-256 hashes match.

- [ ] **Step 3: Publish an immutable release**

Run remotely with a UTC release timestamp:

```sh
sudo mkdir -p /var/www/geranoprime.com/releases
sudo mkdir -p /var/www/geranoprime.com/releases/<UTC timestamp>
sudo tar -xzf /tmp/geranoprime-static.tar.gz -C /var/www/geranoprime.com/releases/<UTC timestamp>
sudo ln -sfn /var/www/geranoprime.com/releases/<UTC timestamp> /var/www/geranoprime.com/current
sudo chown -R root:root /var/www/geranoprime.com/releases/<UTC timestamp>
sudo find /var/www/geranoprime.com/releases/<UTC timestamp> -type d -exec chmod 755 {} \;
sudo find /var/www/geranoprime.com/releases/<UTC timestamp> -type f -exec chmod 644 {} \;
```

Expected: `current/index.html` and representative route files exist and are readable by Nginx.

- [ ] **Step 4: Configure Nginx for the static export**

Create a server block with:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name geranoprime.com www.geranoprime.com;
    root /var/www/geranoprime.com/current;
    index index.html;

    location / {
        try_files $uri $uri/ $uri.html =404;
    }

    location = /404.html {
        internal;
    }

    error_page 404 /404.html;

    location ~* \.(?:css|js|jpg|jpeg|gif|png|svg|webp|ico|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
}
```

Expected: `sudo nginx -t` succeeds; `curl -H 'Host: geranoprime.com' http://127.0.0.1/` returns 200.

### Task 4: Configure web DNS, origin TLS, and Cloudflare edge security

**Files:**
- Certbot-managed remote Nginx configuration and certificate files.

- [ ] **Step 1: Upsert DNS-only web records**

Preserve unrelated records and upsert:

```text
A      geranoprime.com      18.145.237.182    proxied=false
CNAME  www                  geranoprime.com   proxied=false
```

Expected: public DNS resolves both hostnames to the EC2 origin.

- [ ] **Step 2: Issue the origin certificate**

Run remotely:

```sh
sudo certbot --nginx -d geranoprime.com -d www.geranoprime.com --non-interactive --agree-tos --email support@geranoprime.com --redirect
sudo certbot renew --dry-run
```

Expected: valid certificate for both names, HTTPS 200 at the origin, and successful renewal dry run.

- [ ] **Step 3: Enable Cloudflare proxy and strict TLS**

Set both web records to `proxied=true`, then update:

```text
ssl = strict
always_use_https = on
automatic_https_rewrites = on
min_tls_version = 1.2
brotli = on
```

Expected: edge HTTPS succeeds, HTTP redirects to HTTPS, and Cloudflare reaches the valid origin certificate.

- [ ] **Step 4: Verify representative website routes**

Request `/`, `/shop/`, `/product/line-wraps-pro-ink/`, `/privacy/`, and a missing route over HTTPS.

Expected: 200 for real routes, 404 for a missing route, Cloudflare response headers present, and no redirect loop.

### Task 5: Authenticate `geranoprime.com` in Brevo

**Files:**
- Cloudflare DNS records returned by Brevo.

- [ ] **Step 1: Create or retrieve the Brevo domain**

If the domain does not exist:

```text
POST https://api.brevo.com/v3/senders/domains
{"name":"geranoprime.com"}
```

Otherwise retrieve:

```text
GET https://api.brevo.com/v3/senders/domains/geranoprime.com
```

Expected: obtain the account-specific Brevo verification, DKIM, and DMARC records.

- [ ] **Step 2: Upsert the exact authentication records in Cloudflare**

Create or update only the names and values returned by Brevo. Keep DKIM and verification TXT records DNS-only. Maintain exactly one `_dmarc.geranoprime.com` TXT record; use the Brevo-provided value initially rather than creating a conflicting second record.

Expected: authoritative DNS returns the exact Brevo values.

- [ ] **Step 3: Trigger and verify Brevo authentication**

Call:

```text
PUT https://api.brevo.com/v3/senders/domains/geranoprime.com/authenticate
GET https://api.brevo.com/v3/senders/domains/geranoprime.com
```

Expected: `verified=true` and `authenticated=true`, with DKIM and DMARC record status true.

### Task 6: Enable Cloudflare inbound mail and pause for Gmail destination verification

**Files:**
- Cloudflare-managed MX and inbound SPF DNS records.

- [ ] **Step 1: Enable Email Routing DNS**

Call:

```text
POST /zones/{zone_id}/email/routing/dns
{"name":"geranoprime.com"}
```

Expected: Cloudflare adds and locks its required MX and inbound SPF records; Email Routing reports ready. Do not add a second root SPF record.

- [ ] **Step 2: Create or reuse the Gmail destination**

If the Gmail address is not already listed:

```text
POST /accounts/{account_id}/email/routing/addresses
{"email":"the supplied Gmail destination"}
```

Expected: Cloudflare sends a verification message to Gmail and returns a destination with `verified=null`.

- [ ] **Step 3: Pause for the user**

Tell the user to open Gmail and click the Cloudflare destination verification link. Make no subsequent routing or sender changes until the user replies `已验证`.

### Task 7: Create the support route and prepare Gmail outbound SMTP

**Files:**
- Cloudflare Email Routing rule.
- Brevo sender identity.

- [ ] **Step 1: Confirm the Gmail destination is verified**

Call:

```text
GET /accounts/{account_id}/email/routing/addresses
```

Expected: the supplied Gmail destination has a non-null `verified` timestamp.

- [ ] **Step 2: Create or update the exact support route**

Upsert one enabled rule:

```json
{
  "name": "support@geranoprime.com to Gmail",
  "enabled": true,
  "matchers": [
    {"type": "literal", "field": "to", "value": "support@geranoprime.com"}
  ],
  "actions": [
    {"type": "forward", "value": ["the supplied Gmail destination"]}
  ]
}
```

Expected: only `support@geranoprime.com` forwards to Gmail; catch-all remains disabled unless it was already intentionally configured.

- [ ] **Step 3: Create or reuse the Brevo sender**

Upsert the sender identity:

```json
{
  "name": "Geranoprime Support",
  "email": "support@geranoprime.com"
}
```

Expected: sender exists and inherits authenticated-domain status, avoiding a separate sender-address verification where Brevo permits it.

- [ ] **Step 4: Provide the Gmail SMTP settings and pause**

Provide the relay values from `GET /v3/account`:

```text
From address: support@geranoprime.com
SMTP server: smtp-relay.brevo.com
Port: 587
Security: TLS/STARTTLS
Username: Brevo account relay username
Password: a Brevo SMTP key, not the API key
```

The user completes Gmail “Accounts and Import → Send mail as → Add another email address”. If Gmail sends a confirmation email or link to `support@geranoprime.com`, pause until the user replies `已验证`.

### Task 8: Perform final web and email verification

**Files:**
- No repository files modified.

- [ ] **Step 1: Verify DNS and email authentication**

Run fresh DNS queries for A/CNAME, MX, SPF, DKIM, and DMARC from public resolvers.

Expected: Cloudflare web records resolve correctly; Cloudflare MX/SPF is singular; Brevo DKIM and DMARC match the authenticated domain.

- [ ] **Step 2: Verify inbound delivery**

Send a controlled message from an external mailbox to `support@geranoprime.com`.

Expected: message arrives in the destination Gmail with intact sender and forwarding headers.

- [ ] **Step 3: Verify outbound delivery**

From Gmail, send as `support@geranoprime.com` to an external test mailbox through Brevo SMTP.

Expected: From header remains `support@geranoprime.com`; Gmail “Show original” reports DKIM pass and DMARC pass, with SPF pass on the Brevo envelope domain.

- [ ] **Step 4: Re-run website verification**

Run:

```text
HTTP redirect check
HTTPS homepage and representative-route status checks
TLS certificate hostname and expiry check
Cloudflare proxy header check
Origin Nginx status and error-log check
```

Expected: no HTTP/TLS/route errors and no new Nginx errors.

- [ ] **Step 5: Document secrets that must be rotated**

Tell the user to revoke and recreate the Cloudflare API token and Brevo API key that were exposed in chat. Preserve the SMTP key only in Gmail’s credential store and never commit it to the repository or server.
