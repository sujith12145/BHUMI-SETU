# BhumiSetu on a Linux container host

Use this deployment for one service and one persistent SQLite database. Keep the instance isolated from public traffic while provisioning staff and validating the release. Follow the [staff register guide](STAFF-REGISTER.md) for application controls and the [exchange contract](EXCHANGE.md) for approved integrations.

The build stage uses Node 22.24.0 on Debian Bookworm. The service runs the official Node 22.24.0 Alpine binary on Alpine 3.25.1. All three source images are pinned by digest. The runtime excludes npm, Yarn and build tools. Recheck the patch level before release. Plan a supported-major upgrade before Node 22 reaches its scheduled end of support on 30 April 2027. [Official image tags](https://github.com/docker-library/official-images/blob/master/library/node) · [Node release schedule](https://github.com/nodejs/Release/blob/main/schedule.json)

## Run a private rehearsal on Windows

This setup uses the Ubuntu WSL 2 distribution, its local Docker Engine, Compose v2, Buildx, Bash, OpenSSL and curl. Run commands from the project directory. The rehearsal script uses the Linux root account to provision private files on the Linux filesystem. The application runs as UID 1000. Use a dedicated local operator account for the host and keep the Docker socket private.

| Command | Result |
| --- | --- |
| `npm run test:docker` | Uses synthetic staff and port 18443. Tests sign-in, role boundaries, file screening, a completed case, restart, backup and restore. Removes the test volume on exit. |
| `npm run docker:up` | Builds and starts project `bhumisetu-rehearsal` on host loopback port 8443. Retains the database across restarts. |
| `npm run docker:screen` | Starts the [local ClamAV services](SCREENING.md), checks official signatures and connects document screening. The choice persists across starts. |
| `npm run docker:admin` | Opens a private Windows first-use window for the local Docker account. Requires the original WSL installation. |
| `npm run docker:backup` | Creates a new encrypted snapshot in a root-only host directory and validates the copy. It remains on the same PC. |
| `npm run docker:status` | Shows the service and its health. |
| `npm run docker:verify` | Checks the published port with the local certificate and tests the app over HTTPS. |
| `npm run docker:setup` | Privately issues or replaces a first-use code for the independent rehearsal administrator. |
| `npm run docker:stop` | Stops the rehearsal and preserves its data. |

The disposable test uses `compose.verification.yaml` with a network-isolated ClamAV instance. Its only signature detects the harmless text `BHUMISETU_FIXTURE_MARKER_2026` in a test PDF. An HTTP 422 response before any project is saved verifies the rejection path. This fixture provides no general malware protection. Keep both verification and rehearsal overrides strictly for synthetic data.

The Windows launcher `Start-BhumiSetu-Docker.cmd` keeps an Ubuntu process active. A Windows reboot or WSL shutdown can suspend the deployment. Run the launcher again to resume it. Use a continuously running Linux host for operational service.

The rehearsal generates a private, self-signed 30-day localhost certificate and a separate wrapping key under `/var/lib/bhumisetu-rehearsal` in Ubuntu. Its HTTPS checks trust only the supplied certificate in addition to the normal trust store. No system or browser trust settings are changed. Verify with the command above. For interactive HTTPS use, supply a certificate trusted by the intended browser and matching the origin. Never click through a browser certificate warning. The Windows staff workspace at [127.0.0.1:5174](http://127.0.0.1:5174/) remains available for interactive local evaluation.

### Local Docker administrator and Windows trust

1. Use `npm run docker:screen` from the source checkout. Verify the scanner and register before enrolling. Open [Setup-Docker-Administrator.cmd](../Setup-Docker-Administrator.cmd) on the same PC. The window pins the verified WSL server certificate. Select **Start private setup** when ready. It replaces any pending invitation for this Docker register. It cannot reset an active administrator.
2. Scan the **BhumiSetu Docker** QR as a separate entry. Choose a unique password and finish within 15 minutes. The first-use session is signed out automatically. Keep your separate Windows entry. Run `npm run docker:verify` and confirm that setup is complete.
3. To check certificate identity without changing Windows, run `./scripts/pilot-trust.ps1 -Action Check` in PowerShell. Compare the entire SHA-256 value with the independent WSL output of `wsl.exe -d Ubuntu --exec openssl x509 -in /var/lib/bhumisetu-rehearsal/localhost.crt -noout -fingerprint -sha256`. The check requires the exact localhost server certificate, both loopback names, a valid lifetime and a verified TLS handshake.
4. If the operator authorises a change to the **current Windows user's Root store**, use `./scripts/pilot-trust.ps1 -Action Install -Fingerprint $sha` with the independently verified 64 hexadecimal characters (omit colons). Check Windows' own prompt before accepting it. Test [localhost](https://localhost:8443/) in a fresh browser window and sign in as `admin@bhumi.local` with the next Docker code. Stop on any warning. Remove this entry at retirement or renewal with `./scripts/pilot-trust.ps1 -Action Remove -Fingerprint $sha` using the **old** fingerprint. Local trust does not make this certificate publicly trusted.
5. Run `npm run docker:backup` after activation and before upgrades. Snapshots and checksums are stored under `/var/lib/bhumisetu-pilot-backups`. Protect the checksum and original wrapping key separately. Do not put the folder or private activation material in Git. Move recovery copies to approved, independent storage before using live data.

Protect the wrapping key separately from the volume. To renew an expired rehearsal certificate, stop the rehearsal, replace only `localhost.crt` and `localhost.key` in the private directory with a matching pair for localhost, set owner and group to 1000 and mode 0400, then run `npm run docker:up`. Preserve `wrapping.key`. Use a fresh project, certificate and key for any operational site.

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
