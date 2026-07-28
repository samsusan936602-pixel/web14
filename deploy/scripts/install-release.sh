#!/usr/bin/env bash
set -euo pipefail

release_id="$1"
expected_sha256="${2^^}"
archive_path="/tmp/geranoprime-static.tar.gz"
nginx_config_source="/tmp/geranoprime.com.conf"
release_root="/var/www/geranoprime.com/releases"
release_path="${release_root}/${release_id}"

actual_sha256="$(sha256sum "${archive_path}" | awk '{print toupper($1)}')"
if [[ "${actual_sha256}" != "${expected_sha256}" ]]; then
  printf 'Archive checksum mismatch: expected %s, got %s\n' \
    "${expected_sha256}" "${actual_sha256}" >&2
  exit 1
fi

sudo mkdir -p "${release_path}"
sudo tar -xzf "${archive_path}" -C "${release_path}"
sudo chown -R root:root "${release_path}"
sudo find "${release_path}" -type d -exec chmod 755 {} \;
sudo find "${release_path}" -type f -exec chmod 644 {} \;

test -f "${release_path}/index.html"
test -f "${release_path}/icon.svg"
test -f "${release_path}/shop/index.html"
test -f "${release_path}/product/plano-edge-leader-management-box/index.html"

sudo ln -sfn "${release_path}" /var/www/geranoprime.com/current
sudo install -m 0644 "${nginx_config_source}" \
  /etc/nginx/sites-available/geranoprime.com
sudo ln -sfn /etc/nginx/sites-available/geranoprime.com \
  /etc/nginx/sites-enabled/geranoprime.com
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
sudo systemctl is-active nginx

homepage="$(curl --fail --silent --show-error \
  --resolve geranoprime.com:443:127.0.0.1 \
  https://geranoprime.com/)"
grep -Fq '<title>GERANO PRIME | Fishing Storage, Tools &amp; Waterproof Gear</title>' \
  <<<"${homepage}"

printf 'release=%s\nsha256=%s\n' "${release_id}" "${actual_sha256}"
