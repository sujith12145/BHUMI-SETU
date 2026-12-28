# Local Docker document screening

Use the source checkout and synthetic documents. The Windows installation, Docker rehearsal and hosted register have separate configuration. The hosted service uses the [operator-managed scanner](CONTAINER.md#maintain-document-screening).

## Enable and verify

Start Ubuntu WSL 2 with Docker Engine and Compose v2. Allow room for the application as well as ClamAV. The launcher checks for at least 4 GiB of available Linux memory on first start. The scanner and updater each have their own memory limit of 4 GiB and 2 GiB respectively. FreshClam needs DNS, HTTPS and disk space for downloads and temporary files.

Run these commands in the source directory. On Windows use PowerShell. The first download and database validation may take several minutes.

```powershell
npm run docker:screen
npm run docker:verify
wsl.exe -d Ubuntu --exec bash scripts/local-screening.sh verify
```

The first command connects the Docker rehearsal to the scanner and remembers that choice across starts. The second tests HTTPS readiness and sends harmless sample bytes through the register's scanner client. The third checks both services, the socket owner and permissions, the loaded version and a separate clean stream from UID 1000. On a Linux host run the last command as the rehearsal operator without the WSL prefix.

## What is isolated

- The separate `bhumisetu-screening` project publishes no ports. The offline scanner has no network interface outside its own loopback and can only read the signature database. The FreshClam updater can reach the network and write the database. It has no document socket, application keys or register volume.
- The register mounts only the socket directory, read-only. It streams document bytes to the scanner. The Linux host directory `/var/lib/bhumisetu-screening` is restricted to root. It holds separate database and socket directories.
- The updater uses [official FreshClam signatures](https://docs.clamav.net/manual/Usage/SignatureManagement.html) and checks 12 times a day. ClamD watches for changes every five minutes. The launcher uses the version loaded by the daemon for the freshness check. If that timestamp is missing, unreadable, in the future or at least 48 hours old, the monitor withholds socket access from the register on its next check. A healthy download alone does not prove the new signatures loaded.
- The 48-hour cutoff is a local pilot setting. It does not establish compliance with a site's malware policy. Test the pinned scanner image and update its digest before the engine reaches end of support. Review [ClamAV resource guidance](https://docs.clamav.net/manual/Installing/Docker.html).

## Operate and recover

Use `wsl.exe -d Ubuntu --exec bash scripts/local-screening.sh status` to inspect service state. In Ubuntu, view recent private logs with `docker compose --env-file /dev/null -p bhumisetu-screening -f compose.screening.yaml logs --tail 30`. Keep logs private.

If screening fails, investigate memory, disk capacity, UTC time, update errors and directory ownership. Respect any download cooldown. Correct the underlying issue and run `npm run docker:screen` again, then repeat both verification commands. Keep the screening marker in place. Never substitute test signatures or bypass document checks during a failure.

For planned maintenance stop the register first with `npm run docker:stop`, then run `wsl.exe -d Ubuntu --exec bash scripts/local-screening.sh stop`. This retains signatures and application data. Restart with `npm run docker:up` and verify both services. A stopped WSL distribution cannot provide continuous monitoring or signature updates.
