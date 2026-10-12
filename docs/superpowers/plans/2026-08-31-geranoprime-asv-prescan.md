# GERANO PRIME ASV Pre-Scan Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish evidence-backed pre-scan hardening for `scan.geranoprime.com` without asserting PCI compliance or changing unrelated tenants on the shared source server.

**Architecture:** The ASV target remains a DNS-only Cloudflare A record that reaches the real GERANO PRIME static-site Nginx virtual host on the Alibaba Cloud instance. Nginx hardening stays scoped to `/etc/nginx/conf.d/scan.geranoprime.com.conf`; SSH and cloud-security-group changes wait for a verified alternate management channel.

**Tech Stack:** Alibaba Cloud Linux 3, system-package Nginx 1.24, Certbot/Let's Encrypt, Cloudflare DNS, external TCP/HTTPS probes.

---

### Task 1: Preserve the ASV evidence boundary

**Files:**
- Create: `docs/superpowers/plans/2026-08-31-geranoprime-asv-prescan.md`
- Input later: complete ASV PDF and CSV supplied by the merchant or ASV portal

- [ ] **Step 1: Do not classify a vulnerability before the complete reports are available.**

Record the current state as "pre-scan only". Do not populate a FAIL count, CVE list, Special Notes declaration, scope attestation, or AoSC conclusion from screenshots or assumptions.

- [ ] **Step 2: When the PDF and CSV arrive, parse the CSV before applying any report-driven change.**

Run a local, read-only aggregation that counts only rows where `PCI Compliant?` is exactly `FAIL`, then groups by vulnerability name, CVE, host, and port. Maintain separate sections for PASS potential problems, Special Notes, MX/associated hosts, and attestation items.

- [ ] **Step 3: Keep the conclusion constrained.**

Until a new ASV report is available, use only: "Local and public pre-checks support a new scan; a new ASV report and any required attestation still determine compliance."

### Task 2: Verify the scan target and keep its scope truthful

**Files:**
- Inspect: Cloudflare DNS zone `geranoprime.com`
- Inspect: `/etc/nginx/conf.d/scan.geranoprime.com.conf`

- [ ] **Step 1: Verify the DNS-only target and absence of a direct-origin IPv6 record.**

Run from an external network:

```powershell
Resolve-DnsName scan.geranoprime.com -Type A -Server 1.1.1.1
Resolve-DnsName scan.geranoprime.com -Type AAAA -Server 1.1.1.1
curl.exe --noproxy '*' -sSI https://scan.geranoprime.com/
```

Expected: the A record resolves to `47.253.148.182`, no AAAA record is returned, and the HTTPS response is served directly by that IP.

- [ ] **Step 2: Preserve existing email routing.**

Do not remove Cloudflare Email Routing MX records. They are unrelated to the scan target and are required for the configured support-mail routing.

### Task 3: Apply isolated Nginx pre-scan hardening

**Files:**
- Backup: `/root/asv-backups/scan.geranoprime.com.conf.<UTC timestamp>`
- Modify: `/etc/nginx/conf.d/scan.geranoprime.com.conf`

- [ ] **Step 1: Take a dated server-side backup before changing the virtual host.**

```bash
install -d -m 0700 /root/asv-backups
stamp=$(date -u +%Y%m%dT%H%M%SZ)
cp -a /etc/nginx/conf.d/scan.geranoprime.com.conf "/root/asv-backups/scan.geranoprime.com.conf.${stamp}"
```

- [ ] **Step 2: Add only vhost-scoped hardening directives in the HTTPS server block.**

Add these directives without deleting existing certificate, root, cache, or security-header directives:

```nginx
server_tokens off;
add_header Strict-Transport-Security "max-age=31536000" always;
```

`server_tokens off` limits response-banner disclosure only; it is not a substitute for a supported package. The existing Certbot-managed `options-ssl-nginx.conf` already sets TLS 1.2 and TLS 1.3; adding a second `ssl_protocols` directive in this server block would make Nginx configuration invalid. Do not add a CSP until the site’s runtime resource inventory is reviewed, because an unverified CSP can break legitimate commerce or analytics resources.

- [ ] **Step 3: Validate Nginx before applying the configuration.**

```bash
nginx -t
systemctl reload nginx
systemctl is-active nginx
```

Expected: syntax test succeeds and Nginx remains active. If `nginx -t` fails, restore the timestamped backup and do not reload.

- [ ] **Step 4: Check false-positive legacy paths before adding exceptions.**

```powershell
curl.exe --noproxy '*' -sSI https://scan.geranoprime.com/member.php
curl.exe --noproxy '*' -sSI https://scan.geranoprime.com/newreply.php
curl.exe --noproxy '*' -sSI https://scan.geranoprime.com/editpost.php
```

Only add exact `return 410` locations if a path is routed into an application-style response that could be fingerprinted as legacy forum software. Do not add a blanket PHP block.

### Task 4: Keep system packages and unrelated tenants safe

**Files:**
- Inspect: `/etc/nginx/nginx.conf`
- Inspect only: `/etc/nginx/conf.d/advaninchone.conf`, `/etc/nginx/conf.d/advenorace.conf`, `/etc/nginx/conf.d/chroqbnosbeqcvnd.com.conf`
- Inspect only: `advaninchone.service`, `advenorace-checkout.service`, `chroqbnosbeqcvnd-checkout.service`

- [ ] **Step 1: Record package support evidence.**

```bash
rpm -q nginx openssl openssh-server
dnf -q check-update nginx openssl openssh-server
```

Expected current result: Nginx 1.24 system package is installed and the configured Alibaba Cloud Linux repositories report no update. Do not replace the system Nginx repository solely to change a version string without a report-confirmed vulnerability and a compatibility window for every tenant.

- [ ] **Step 2: Do not change other tenants’ listeners or services.**

The host also runs unrelated Next.js and payment services. Their loopback listeners are not part of GERANO PRIME’s scan vhost. The public `*:3000` listener is cloud-security-group filtered in the current external probe, but it must be remediated only with its owning application’s deployment owner and rollback plan.

### Task 5: Restrict management exposure only after alternative access is verified

**Files:**
- Cloud configuration: Alibaba Cloud ECS security group for `i-0xi7siidq3rz0an6s4nt`
- Host firewall configuration: whichever firewall system is intentionally adopted after change approval

- [ ] **Step 1: Verify a non-SSH management path before touching port 22.**

Use the Alibaba Cloud Console Workbench for the specific instance and confirm an interactive shell can run `id -u` after the existing SSH session is disconnected. Record only the successful access method, not credentials.

- [ ] **Step 2: Restrict the cloud security group.**

Keep public inbound 80/TCP and 443/TCP. Remove any `0.0.0.0/0`, `::/0`, All TCP, or All Traffic permissions for 22/TCP; permit 22 only from a fixed administrator or verified jump-host CIDR. Do not reopen 3389/TCP.

- [ ] **Step 3: Add a matching host firewall only after the cloud rule and Workbench access work.**

Allow 80/TCP and 443/TCP publicly, allow 22/TCP only from the approved management CIDR, and deny 3000/TCP, 3389/TCP, databases, and unused service ports. Do not use a blanket host firewall command until the chosen firewall tool and all existing tenant dependencies are reviewed.

- [ ] **Step 4: Verify from an external network.**

```powershell
# Run nmap when available; otherwise use fixed-timeout TCP probes and record that limitation.
nmap -Pn -sV -p 22,80,443,3000,3389 scan.geranoprime.com
```

Expected: 80 and 443 open; 3000 and 3389 filtered or closed; 22 filtered or restricted to the intended management source.

### Task 6: Run the final pre-scan validation and hand off to ASV workflow

**Files:**
- Inspect: `/etc/nginx/conf.d/scan.geranoprime.com.conf`
- Output later: new ASV CSV/PDF and final AoSC from the ASV platform

- [ ] **Step 1: Confirm direct HTTP and HTTPS behavior.**

```powershell
curl.exe --noproxy '*' -sSI http://scan.geranoprime.com/
curl.exe --noproxy '*' -sSI https://scan.geranoprime.com/
```

Expected: HTTP returns a redirect to HTTPS; HTTPS returns a successful response from `47.253.148.182` with a valid certificate.

- [ ] **Step 2: Confirm TLS protocol policy from an external host.**

```bash
openssl s_client -connect scan.geranoprime.com:443 -servername scan.geranoprime.com -tls1
openssl s_client -connect scan.geranoprime.com:443 -servername scan.geranoprime.com -tls1_1
openssl s_client -connect scan.geranoprime.com:443 -servername scan.geranoprime.com -tls1_2
openssl s_client -connect scan.geranoprime.com:443 -servername scan.geranoprime.com -tls1_3
```

Expected: TLS 1.0 and 1.1 fail; TLS 1.2 and 1.3 succeed.

- [ ] **Step 3: Initiate a new ASV scan only after all public pre-checks are recorded.**

Submit `scan.geranoprime.com` as the scan target. Keep the target representative of the real GERANO PRIME site. When results return, complete any Scope Validation, Special Note declaration, dispute, and ASV approval workflow truthfully; download the final AoSC rather than treating a technical scan report as proof of compliance.
