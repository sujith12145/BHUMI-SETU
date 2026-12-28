# BhumiSetu production acceptance record

**Release decision pending. Use synthetic records only.** The [local release checks](RELEASE.md) cover nine roles, test accounts, HTTPS, scanner outages, restart and recovery in isolated environments. The [capacity exercise](SCALE-TEST.md) used one host. These results leave the intended site, operating authority, independent assessment and recovery objectives open.

## Evidence for one site and one image

Keep ingress restricted during validation. Use the [container guide](CONTAINER.md) to activate the hosted administrator privately and check the approved HTTPS origin from an independent machine. Windows and Docker use separate registers. A localhost certificate cannot demonstrate trust at the operational hostname.

Each office should lodge signed findings in its controlled records system. For each row, record the site, exact image digest, scope, test date, result, unresolved issues, responsible office, review deadline and a reference to the signed evidence. The authority should explicitly review any excluded functions. A disabled integration can be evidenced by its approved exclusion and a test that it stays disabled.

| Receipt | Responsible office | Evidence to review |
| --- | --- | --- |
| `authority` | Acquisition authority | Approved jurisdictions, delegation, applicable state procedure and a witnessed case through possession and handover. |
| `release` | Release manager | Publisher verification, deployed image digest, software inventory, current dependency and image scans, supported base images and rollback target. |
| `hosting` | Infrastructure | Approved DNS, successful external deployment check, intended browser trust, renewal drill, encrypted storage, ingress limits and outbound restrictions. |
| `identity` | Identity administrator | Verify named administrators, fresh MFA sign-in, revocation, independent recovery and denials across agencies and districts. Never retain QR codes or sign-in details. |
| `screening` | Security operations | Current official malware signatures, stale-update alert, isolated blocked-file and scanner-outage tests, recovery and audit events. |
| `security` | Security assessor | Independent assessment, retest, remediation decisions and a valid safe-to-host certificate covering the intended deployment. |
| `privacy` | Privacy and records office | Approved purposes, legal basis, public help, data flows, retention and holds, disclosure checks, and tested correction, grievance and disposal procedures. |
| `incident` | Incident lead | Approved time source, restricted log retrieval, on-call acknowledgement and a timed reporting exercise using [the incident drill](COMPLIANCE.md). |
| `recovery` | Continuity team | Separate key custody, verified off-host snapshot, [isolated restore](RECOVERY.md), measured recovery time and data loss against agreed limits. Reconcile later account changes before restoring traffic. |
| `capacity` | Service operations | Representative peak and sustained workloads, outage and failover results, measurable service objectives, fault alerts and rollback rehearsal. |
| `accessibility` | Web information manager | [Human accessibility review](ACCESSIBILITY.md) across roles, languages, mobile, maps, documents and assistive technologies. Record GIGW assessment and remediation. |
| `integration` | Integration and finance owners | [Approved exchanges](EXCHANGE.md), provider acceptance and reconciliation. This application records payment evidence and cannot move money. |
| `decision` | Release authority | Date the final decision after the reviews. Identify scope, residual risks, release window, stop conditions, rollback owner and next review. A refusal or unresolved condition keeps the site closed. |

## Verify the inventory offline

The optional checker verifies file integrity and review dates. **A successful result does not verify signatures, read decisions or authorise deployment.** Independently authenticate the signed record and each decision before enabling traffic.

1. On a private Linux operator host, create a fresh access-restricted folder outside the checkout and release ZIP. From the source root, generate an empty index with the following commands. Use the approved location in place of the example.

   ```sh
   umask 077
   review=/private/bhumisetu-review
   mkdir -m 700 "$review" && node scripts/check-acceptance.mjs --template > "$review/review.json"
   ```

2. Set `origin` to the exact HTTPS origin and `imageDigest` to the reviewed Docker image identifier in `sha256:` format with 64 lowercase hex digits. Keep personal details, case evidence, credentials and raw logs out of this inventory. Store a redacted receipt for each control under its fixed filename, such as `hosting.receipt`. Use regular files.
3. In `review.json`, enter each receipt's lowercase `sha256` from the authenticated review record and its `reviewedOn` and `reviewBy` dates as UTC `YYYY-MM-DD`. Use the earliest applicable expiry or reassessment deadline. Protect the completed index separately against alteration.
4. Export `BHUMI_ORIGIN` from the approved site configuration and `BHUMI_IMAGE_DIGEST` from the actual running register, independently of the index. For Docker, obtain the latter with `docker inspect --format '{{.Image}}' "$(bhumi_compose ps -q register)"` in the operator shell described in the container guide. Use the same Docker identifier type in the review record.
5. Run `node scripts/check-acceptance.mjs --check "$review"` from the source root. Exit 1 means evidence needs attention. Exit 2 means verification could not run reliably. Stop on either result. Repeat after deployment changes or an expired review. Preserve the decision and previous evidence under the approved retention schedule.

## Official references for the reviewers

- Government hosting requires a safe-to-host certificate from an eligible auditor. Assess accessibility against WCAG 2.1 AA under GIGW 3.0. [GIGW accessibility and cybersecurity guidance](https://guidelines.india.gov.in/new-features-of-gigw-3-0/)
- For covered organisations, test the six-hour reporting process for listed incidents, the designated contact, clock synchronisation and secure retention of ICT logs in India over a rolling 180 days. [CERT-In directions, clauses i–iv and Annexure I](https://www.cert-in.org.in/PDF/CERT-In_Directions_70B_28.04.2022.pdf)
- Before launch, the records office should map each activity to the provisions currently in force, account for phased commencement and check later corrections. [MeitY Act commencement notification](https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf) · [DPDP Rules 1 and 6–8](https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf) · [MeitY publications and corrigendum](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025-2)
