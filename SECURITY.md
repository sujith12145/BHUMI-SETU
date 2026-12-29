# Reporting and preventing data exposure

The staff application runs from `backend/server.mjs`, `backend/register/` and `src/register/`. The older Python and TypeScript simulators are archived examples. Do not deploy them or rely on their example accounts. Use fictional records until the operating authority has approved the site.

## If you suspect a leak

1. Alert the operator or the responsible security team immediately through its verified private channel. For a repository issue, use **Security → Report a vulnerability** if the repository owner has enabled it. Otherwise contact the maintainer privately. Keep sensitive reports out of public issues, discussions and pull requests.
2. Share the affected version, screen or operation, approximate time and time zone, expected access and observed behaviour. Use fictional examples. Do not attach credentials, QR codes, coordinates, case files, databases, private logs or personally identifying screenshots.
3. For a disclosed password or authenticator QR code, have a different verified administrator revoke sessions and **Reset access**. Re-enrol with a new password and authenticator. If you are the sole administrator of the default local Windows register and still control both factors, open [Rotate-Administrator.cmd](scripts/windows/Rotate-Administrator.cmd) in `scripts/windows` from the original Windows profile. Replace any reused password elsewhere. A new six-digit code alone does not replace the authenticator secret.
4. For a service credential that entered Git, revoke or rotate it with the issuer. Check usage logs, prior releases and all copies. Updating the current branch leaves earlier commits and forks intact. Coordinate any history cleanup with repository owners and collaborators. Follow [GitHub's remediation guidance](https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret).
5. Escalate possible exposure of a database wrapping key to the operator. Preserve recovery material and plan a controlled migration. Replacing the key file directly can make existing data inaccessible.

## Before sharing a build

- Run `npm run check:publication` in the source checkout. It checks current and staged text, including new unignored files. After staging, run `npm run check:publication -- --index` to scan exactly the proposed commit. The command reports file names and categories without showing matched values. Use `npm run check:publication -- --self-test` for synthetic checks.
- Run `npm run check:publication -- --history` after committing and before pushing. It checks commit messages and distinct file versions reachable from HEAD, including merged and reverted changes. It requires a full clone. Run `node scripts/test-publication.mjs` to exercise the checks in an isolated repository. GitHub repeats the history check after a push or pull request. The workflow cannot prevent data from reaching GitHub in the original upload.
- Inspect screenshots, maps, documents, exports and compressed archives separately. The text checker cannot detect sensitive content in images or identify every type of secret. Treat any credential formerly used with a real service as exposed if it appeared in repository history. After a history cleanup, use a new clone and transfer reviewed changes without merging the superseded history.
- On the Linux Docker host, `bash scripts/check-archive.sh` checks local release images for recognised credential patterns without starting them. The image build and packaging checks use a separate redacted result tied to the scanned image. Refresh the advisory database before promotion.
- Review role changes with an authorised officer. Use `npm run test:release` and the isolated Docker tests before deployment. Restrict access to local storage, test logs, backups and keys. Independently assess private data in general-purpose fields, published notices and small-group reports.

## Operator responsibilities

Keep a verified incident contact, monitor security events, practise recovery and follow the applicable notification process. This pilot has no automatic incident reporting. The [operational checklist](docs/COMPLIANCE.md) and [recovery guide](docs/RECOVERY.md) describe the evidence to retain. Automated checks cannot certify that a deployment is safe.
