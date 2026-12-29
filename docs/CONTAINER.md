# BhumiSetu on a Linux container host

Use this deployment for one service and one persistent SQLite database. Keep the instance isolated from public traffic while provisioning staff and validating the release. Follow the [staff register guide](STAFF-REGISTER.md) for application controls and the [exchange contract](EXCHANGE.md) for approved integrations.

The build stage uses Node 22.24.0 on Debian Bookworm. The service runs the official Node 22.24.0 Alpine binary on Alpine 3.25.1. All three source images are pinned by digest. The runtime excludes npm, Yarn and build tools. Recheck the patch level before release. Plan a supported-major upgrade before Node 22 reaches its scheduled end of support on 30 April 2027. [Official image tags](https://github.com/docker-library/official-images/blob/master/library/node) · [Node release schedule](https://github.com/nodejs/Release/blob/main/schedule.json)

## Run a private rehearsal on Windows

This setup uses the Ubuntu WSL 2 distribution, its local Docker Engine, Compose v2, Buildx, Bash, OpenSSL and curl. Run commands from the project directory. The rehearsal script uses the Linux root account to provision private files on the Linux filesystem. The application runs as UID 1000. Use a dedicated local operator account for the host and keep the Docker socket private.

| Command | Result |
| --- | --- |
| `npm run test:docker` | Uses synthetic staff and port 18443. Tests sign-in, role boundaries, file screening, a completed case, live TLS replacement, restart, backup and restore. Removes the test volume on exit. |
| `npm run docker:up` | Builds and starts project `bhumisetu-rehearsal` on host loopback port 8443. Retains the database across restarts. |
| `npm run docker:screen` | Starts the [local ClamAV services](SCREENING.md), checks official signatures and connects document screening. The choice persists across starts. |
| `npm run docker:admin` | Opens a private Windows first-use window for the local Docker account. Requires the original WSL installation. |
| `npm run docker:backup` | Creates a new encrypted snapshot in a root-only host directory and validates the copy. It remains on the same PC. |
| `npm run docker:autorenew` | Enables automatic local TLS renewal on an existing running pilot. Re-run to update the installed timer and code. |
| `npm run docker:tls` | Prints public certificate dates, fingerprints, timer state and live HTTPS checks. |
| `npm run docker:status` | Shows the service and its health. |
| `npm run docker:verify` | Checks the published port with the local certificate and tests the app over HTTPS. |
| `npm run docker:setup` | Privately issues or replaces a first-use code for the independent rehearsal administrator. |
| `npm run docker:stop` | Stops the rehearsal and preserves its data. |

The disposable test uses `compose.verification.yaml` with a network-isolated ClamAV instance. Its only signature detects the harmless text `BHUMISETU_FIXTURE_MARKER_2026` in a test PDF. An HTTP 422 response before any project is saved verifies the rejection path. This fixture provides no general malware protection. Keep both verification and rehearsal overrides strictly for synthetic data.

**To demonstrate a configured pilot on Windows**, double-click [Start-BhumiSetu-Docker.cmd](../Start-BhumiSetu-Docker.cmd) in the project folder. It starts the existing containers without rebuilding, checks HTTPS readiness and opens [BhumiSetu](https://localhost:8443/) in your browser. Sign in with your Docker password and a fresh code from your Docker authenticator entry. Keep the launcher open or minimized so Ubuntu stays active. After a reboot or WSL shutdown, double-click the launcher again. Use a continuously running Linux host for operational service.

New rehearsals start with a self-signed 30-day localhost certificate and a separate wrapping key under `/var/lib/bhumisetu-rehearsal` in Ubuntu. The launcher leaves Windows trust unchanged. Enable automatic renewal before granting browser trust if you intend to keep this pilot. Never click through a browser certificate warning. The [Windows staff workspace](http://127.0.0.1:5174/) stays separate.

### Automatic HTTPS renewal for the local pilot

Use the Windows source checkout with Ubuntu WSL, systemd, Python 3.10+, OpenSSL 3 and a Docker Compose version that supports [`!override`](https://docs.docker.com/reference/compose-file/merge/#replace-value). The pilot was tested with Compose 2.40.3. This procedure applies only to the private register on [localhost](https://localhost:8443/). It does not configure a public deployment.

1. With the pilot running and healthy, run `npm run docker:autorenew` once. During the first switch the installer checks a new database backup, preserves the original wrapping key and data volume, and briefly recreates the register. If you already enrolled, continue using the same administrator, password and authenticator. Keep your existing Windows launcher open or restart it if it exited during the switch.
2. In PowerShell run `npm run docker:tls`. Check the **Root** SHA-256 against `wsl.exe -d Ubuntu --exec openssl x509 -in /var/lib/bhumisetu-rehearsal/tls/live/root.crt -noout -fingerprint -sha256`. The server fingerprint will change on each renewal.
3. Open [Trust-Docker-Localhost.cmd](../scripts/windows/Trust-Docker-Localhost.cmd) on your pilot PC. Approve the matching **BhumiSetu Pilot Root** only if you trust this Ubuntu environment. This adds a private root to the current Windows user's Trusted Roots. It affects applications that use that store and applies on all ports. The script checks the signed localhost chain, name restrictions and live peer before installation. Windows may ask for confirmation. Verify with `./scripts/pilot-trust.ps1 -Action Check` and open the site in a fresh browser window.
4. If you trusted the old single certificate, you can now remove that entry by its original fingerprint using the removal command below. For normal renewals keep the pilot root installed.

Ubuntu checks at boot and daily at 03:00 Ubuntu time. The [persistent systemd timer](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html#Persistent=) catches missed runs after shutdown. Startup through `docker:up` or `docker:screen` also checks before launching. A 90-day server certificate is replaced once it has 30 days left, including after an extended shutdown. No sign-in or Internet access is needed for renewal. Ubuntu must be running for the timer to execute. Restart the Windows launcher after a reboot.

The installer stores a root-owned copy of the renewal script under `/usr/local/lib/bhumisetu-pilot`. The service can write only to the live TLS directory and private temporary space. It has no access to the Docker socket, register volume or wrapping key. The root private key is generated in memory and discarded. A separate Ubuntu-only issuer can sign for `localhost` and `127.0.0.1` under critical [name constraints](https://docs.openssl.org/3.5/man5/x509v3_config/#name-constraints).

The container reads the public root and server key pairs from a read-only directory. Each replacement is checked before switching the `current` link. The server checks every three seconds and [reloads the TLS context](https://nodejs.org/api/tls.html#serversetsecurecontextoptions). On error it keeps the loaded identity and retries. Keep the entire `tls` directory private. The authority lasts about 100 years. Replacing the PC, losing the issuer or reaching its expiry requires fresh trust setup. Remove trust immediately if the signing key is compromised.

**Checks and recovery.** Run `npm run docker:tls` to compare the active peer and disk certificate and confirm timer health. In Ubuntu inspect `journalctl -u bhumisetu-pilot-tls.service -n 30` on failure. Correct the clock or restore missing original files and run `systemctl start bhumisetu-pilot-tls.service` as root to retry. Re-run `npm run docker:autorenew` to refresh the installed units. Do not delete the volume or generate a new `wrapping.key`. Keep independent protected backups of the database and its original key. For isolated expiry tests on Ubuntu with OpenSSL 3.5, use `python3 -I -B scripts/test-pilot-tls.py -v` as root. The tests use temporary directories and leave the clock unchanged.

At retirement, disable scheduling with `systemctl disable --now bhumisetu-pilot-tls.timer` in Ubuntu and remove the exact pilot root from Windows by fingerprint. Retiring trust does not delete the register.

### Local Docker administrator and Windows trust

1. Use `npm run docker:screen` from the source checkout. Verify the scanner and register before enrolling. Open [Setup-Docker-Administrator.cmd](../scripts/windows/Setup-Docker-Administrator.cmd) in `scripts/windows` on the same PC. The window pins the verified WSL server certificate. Select **Start private setup** when ready. It replaces any pending invitation for this Docker register. It cannot reset an active administrator.
2. Scan the **BhumiSetu Docker** QR as a separate entry. Choose a unique password and finish within 15 minutes. The first-use session is signed out automatically. Keep your separate Windows entry. Run `npm run docker:verify` and confirm that setup is complete.
3. To check certificate identity without changing Windows, run `./scripts/pilot-trust.ps1 -Action Check` in PowerShell. For automatic renewal compare the root as described above. For the original self-signed setup compare the entire SHA-256 value with `wsl.exe -d Ubuntu --exec openssl x509 -in /var/lib/bhumisetu-rehearsal/localhost.crt -noout -fingerprint -sha256`.
4. If the operator authorises a change to the **current Windows user's Root store**, use `./scripts/pilot-trust.ps1 -Action Install -Fingerprint $sha` with the independently verified 64 hexadecimal characters (omit colons). Check Windows' own prompt before accepting it. Test [localhost](https://localhost:8443/) in a fresh browser window and sign in as `admin@bhumi.local` with the next Docker code. Stop on any warning. To remove a retired certificate, run `./scripts/pilot-trust.ps1 -Action Remove -Fingerprint $sha` with the **retired** fingerprint. Local trust does not make a certificate publicly trusted.
5. Run `npm run docker:backup` after activation and before upgrades. Snapshots and checksums are stored under `/var/lib/bhumisetu-pilot-backups`. Protect the checksum and original wrapping key separately. Do not put the folder or private activation material in Git. Move recovery copies to approved, independent storage before using live data.

For a legacy pilot **without automatic renewal** whose initial certificate has already expired, stop the rehearsal, replace only `localhost.crt` and `localhost.key` in the private directory with a matching pair for localhost, set owner and group to 1000 and mode 0400, then run `npm run docker:up`. Preserve `wrapping.key`. Use a fresh project, certificate and key for any operational site.

## Prepare a dedicated host

Use a maintained Linux Docker Engine with Compose v2 and BuildKit. Build in a trusted environment. The optional `BHUMI_NODE_IMAGE` override applies to the build stage. Update both Node image pins together. Record and promote the tested final digest because Alpine package updates can change a rebuild. Inspect and scan the built image before promotion.

The container runs as UID and GID 1000. Its root filesystem is read-only. It can write to a bounded temporary filesystem and to the named volume mounted at `/var/lib/bhumisetu`. Use a private local filesystem with SQLite locking and encrypted storage. For a pre-existing volume, confirm that UID 1000 has exclusive read/write access to the database directory, including its WAL files. Preserve the volume when replacing a container.

For every non-loopback HTTPS deployment include `compose.live.yaml`. Copy `.env.example` to `/private/bhumisetu.env` outside the project or extracted release, restrict it to the operator and fill every blank. Use plain single-line text without angle brackets or control characters. Keep all key material in separate files readable only by the mapped container user and authorised operators. [Docker Compose secrets](https://docs.docker.com/compose/how-tos/use-secrets/)

| Variable | Required value |
| --- | --- |
| `BHUMI_ORIGIN` | Canonical HTTPS origin, including a non-default port if used. Example `https://land.example.org`. Omit a trailing slash. Use a DNS hostname covered by the certificate. |
| `BHUMI_ADMIN_EMAIL` and `BHUMI_ADMIN_NAME` | Verified work address and display name for the first administrator. Hosted setup rejects the local `@bhumi.local` domain. |
| `BHUMI_OPERATOR_NAME` | Responsible public office, up to 160 characters. |
| `BHUMI_SUPPORT_EMAIL` | Monitored public contact address, up to 254 characters. |
| `BHUMI_RETENTION_NOTICE` | Approved records retention statement, up to 500 characters. |
| `BHUMI_CLAMD_DIR` | Absolute path to the existing host directory containing `clamd.sock`. |
| `BHUMI_KEY_FILE` | Absolute host path to a file containing exactly 32 random bytes encoded in standard Base64, supplied by the secret manager. Escrow it separately from backups. Never replace it with a new key for an existing database. |
| `BHUMI_CERT_FILE` | Absolute host path to the TLS certificate chain in PEM format, leaf first. |
| `BHUMI_TLS_KEY_FILE` | Absolute host path to the corresponding service private key in PEM format. |
| `BHUMI_HOST_PORT` | Optional loopback port on the host. The default is 8443. |

Review the office, contact and retention text at `GET /api/v1/support` before opening access. These values are public. Enforce the stated retention policy separately for records and backups.

### Maintain document screening

Run a dedicated, patched ClamAV daemon on the host before starting the register. Configure a private Unix socket named `clamd.sock`. Give mapped UID 1000 directory traversal and socket write access, including after daemon restarts. Keep TCP disabled. The live override mounts the directory read-only and sets `BHUMI_CLAMD_SOCKET=/run/clamav/clamd.sock`. Allow at least 3 MiB per `INSTREAM` request. [ClamAV protocol](https://docs.clamav.net/manual/Usage/ClamdProtocol.html)

Install official signatures, schedule FreshClam updates, verify the daemon loads each update and alert on failed updates or stale signatures. Readiness checks the database and scanner response only. Uploads and downloads stop on detection (422) or scanner failure (503). Test both paths on an isolated staging site. [ClamAV signature management](https://docs.clamav.net/manual/Usage/SignatureManagement.html)

### Route HTTPS

The default publishes direct HTTPS on host loopback only. Configure an approved host ingress to pass through TLS, or re-encrypt to this listener with SNI set to the origin hostname. Preserve the external Host, Origin and cookies. Limit requests and connections at the ingress. Apply host egress policy to allow only approved destinations. The dedicated bridge disables direct communication between containers on that bridge. External exchange and alert destinations are disabled until explicitly configured.

The readiness probe connects to loopback with the origin's Host and TLS server name. It verifies the certificate. For an internal CA, mount the approved CA bundle as an additional secret in a site-specific Compose override, then set `NODE_EXTRA_CA_CERTS` to its path inside the container. Keep TLS verification enabled.

## Start the hosted service

Choose one path below. Use a clean private Bash session without conflicting exported variables. Keep the selected `bhumi_compose` function and current directory for activation, backup and ongoing operations.

### Build from the source directory

```bash
set -e
bhumi_compose() {
  docker compose --env-file /private/bhumisetu.env -f compose.yaml -f compose.live.yaml "$@"
}
bhumi_compose config --quiet
bhumi_compose build --pull register
bhumi_compose up -d --no-build --wait --wait-timeout 90 register
bhumi_compose ps
```

### Load the separate Linux x86-64 release ZIP

Confirm the ZIP hash and publisher through an independent trusted channel. Extract into a private directory and switch to the folder containing `SHA256SUMS`. The ZIP includes the compressed image, Compose files, `check-deployment.mjs`, inventory and scan results. Keep `release.env` unchanged. Use Compose v2 with support for `!reset`.

```bash
set -e
sha256sum --check SHA256SUMS
archive=$(awk '/  bhumisetu-[0-9a-f]+\.tar\.gz$/ {print $2}' SHA256SUMS)
docker image load --input "$archive"
bhumi_compose() {
  docker compose --env-file /private/bhumisetu.env --env-file release.env -f compose.yaml -f compose.artifact.yaml -f compose.live.yaml "$@"
}
bhumi_compose config --quiet
bhumi_compose up -d --no-build --wait --wait-timeout 90 register
bhumi_compose ps
```

### Verify the listener

Monitor `GET /healthz` for liveness and `GET /readyz` for readiness through the ingress. The image health check polls readiness locally. Before routing traffic, test the listener from the host with the configured external name, external port and local port.

```sh
curl --fail --connect-to land.example.org:443:127.0.0.1:8443 https://land.example.org/readyz
```

## First administrator

Use a private interactive terminal with the running service. Compose allocates a terminal for `exec` by default. Keep the terminal attached and avoid output redirection, recording and shared logs. [Docker Compose exec](https://docs.docker.com/reference/cli/docker/compose/exec/)

```sh
bhumi_compose exec register node backend/server.mjs --bootstrap
```

Open the configured HTTPS origin and enter the **latest** first-use setup code printed in that terminal. Complete password setup and authenticator pairing. An older code stops working after replacement. An activated administrator signs in with email, password and a fresh authenticator code. Give each staff member their own invitation after verifying identity. If a staff code expires, an authorised administrator can reset access for that staff account. The Windows browser pairing procedure applies only to local installations.

## Release and recovery checks

- On an independent, time-synchronised operator host with Node 22, export the exact approved `BHUMI_ORIGIN`, `BHUMI_OPERATOR_NAME`, `BHUMI_SUPPORT_EMAIL` and `BHUMI_RETENTION_NOTICE`. Run `npm run check:deployment` from source or `node check-deployment.mjs` from the extracted ZIP. This read-only public check requires a publicly trusted certificate with over seven days of life, the matching hostname, approved support values, aligned clocks, production headers and assets, completed administrator setup and access denial for anonymous requests. It rejects custom trust overrides and loopback sites. Follow the [production acceptance review](PRODUCTION-ACCEPTANCE.md) separately.
- On a fresh test volume, verify MFA activation, revocation, cross-district isolation, public disclosure and file download permissions. Confirm a restart preserves test records and rejects an incorrect wrapping key on a disposable copy.
- Before upgrading, take a backup with a new filename. The following example temporarily uses the persistent volume as a staging directory. Replace the example filename for each run.

  ```sh
  bhumi_compose exec register node backend/backup.mjs /var/lib/bhumisetu/rehearsal-01.sqlite
  bhumi_compose cp register:/var/lib/bhumisetu/rehearsal-01.sqlite /secure-backups/rehearsal-01.sqlite
  ```

  Replace `/secure-backups` with an existing private destination outside the checkout. Transfer the snapshot to approved off-host storage. Apply the approved retention policy to staged copies. Restore into a new isolated volume as `staff.sqlite` with UID and GID 1000, the matching key and a separate test origin. Verify document hashes and staff recovery before restoring traffic. Never operate two services on one volume.
- Recreate the service when rotating TLS files so the process reads the new credentials. Check readiness and certificate expiry again. Keep the last reviewed image available for rollback with a compatible snapshot.
- Test these procedures on the intended Docker host. Container networking, volume permissions, certificate trust, ingress and recovery under deployment load all require on-host validation.
