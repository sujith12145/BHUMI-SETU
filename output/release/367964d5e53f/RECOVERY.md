# BhumiSetu backup and recovery

## Before taking a snapshot

Use a supported Node release with the [SQLite backup API](https://nodejs.org/api/sqlite.html#sqlitebackupsourcedb-path-options), available on the Node 22 line from 22.16. Run the commands from the project root, under the service identity. In production set `NODE_ENV=production`, `BHUMI_DB_PATH` to the live staff database and `BHUMI_KEY_FILE` to the protected key mount used by that database. Keep the key escrow and backup storage under separate access controls. A snapshot contains encrypted active account credentials, staff information, audit history and attachments.

For a local Windows installation, use the Windows profile that created the register. The protected `local.dpapi` file must remain in the directory containing the configured database. For verification after a loss, point `BHUMI_DB_PATH` at the expected database path in the directory containing that protected key. The original database need not exist for verification.

Choose an existing, private local directory with enough space for the database, its temporary copy and compaction. Restrict the Windows directory ACL to authorised backup operators and the service account. On Unix use an owner-only directory. Exclude staging folders from automatic distribution and synchronisation. Use a fresh timestamped filename each time.

## Create and verify

These examples assume that the operator has provisioned an access-restricted `backups` directory outside public assets.

```sh
npm run backup -- backups/staff-20261227T003000Z.sqlite
npm run backup -- --verify backups/staff-20261227T003000Z.sqlite
```

Each successful run exits with status zero and prints a JSON summary of case, document, account and audit counts, along with a SHA-256 digest. Record that digest in a trusted independent job log. After transferring the snapshot, verify the destination against the original digest, replacing the final argument below with the recorded 64 hexadecimal characters.

```sh
npm run backup -- --verify backups/staff-20261227T003000Z.sqlite ORIGINAL_SHA256
```

The backup tool captures a consistent copy, strips sessions, rate-limit state, pairing requests, invitation codes and pending credentials, and compacts it. It checks SQLite integrity, foreign keys, the encrypted records, active credentials, audit sequence and attachment checksums. Only a completed snapshot is published to the requested name. Two competing attempts cannot overwrite the same destination. Unix publication requires hard links and directory synchronisation. Windows uses a same-volume file move with overwrite disabled. A failure leaves an existing snapshot untouched. If an interrupted job leaves a private `.bhumi-staging-*` directory, isolate it until the job has stopped and have the operator dispose of it under the incident policy.

Without a trusted digest, file verification cannot establish that an otherwise consistent older copy is the intended recovery point. Store a verified second copy in approved off-host storage with versioning and retention. Set the backup interval, recovery time target and drill schedule with the data owner.

## Restore rehearsal

1. Select the approved recovery point and verify its independent checksum using the original key. Investigate any nonzero exit status. Keep the archive unchanged.
2. Quiesce writes before the actual cutover. Preserve the original directory and its database sidecars for rollback. Place a copy of the verified standalone archive under a **new database path** in a clean private directory. Never combine the snapshot with a different database's WAL, journal or shared-memory files.
3. Start an isolated instance against that copy with the original key, no gateway credentials and no public traffic. Verify the counts, permitted sample document downloads, case events and role boundaries. Active accounts retain their password and authenticator registrations. Every user signs in again. Pending staff invitations require an administrator to issue a new code. If no administrator was activated at the snapshot date, use the first-run setup procedure.
4. Reconcile all account disables, resets, role changes, treasury events, public notices and outstanding alerts recorded after the snapshot. Freeze outbound delivery until the receiving gateway has been checked for duplicate events. Record any unrecovered interval and have the designated owner approve cutover.
5. Direct the service to the restored path, check sign-in and recovery, and then resume approved traffic. Preserve the previous generation until the rollback window closes. Document the measured recovery time and any outstanding discrepancies.

Run `node --test backend/register/recovery.test.mjs` for a temporary local rehearsal of record verification, credential handling, failure cleanup and concurrent publication.
