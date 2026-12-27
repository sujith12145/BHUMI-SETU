# BhumiSetu single-host load and recovery exercise

The [test driver](../scripts/test-scale.mjs) connects only to a fresh loopback HTTPS service. Run `node scripts/test-scale.mjs` from the project directory with Node 22.16 or newer, installed dependencies, OpenSSL on PATH and at least 500 MiB of temporary disk space. A successful run replaces the [measurement file](../output/scale-test.json). The test uses temporary encryption and TLS keys and discards its database. It does not reuse a site, operator account or external gateway.

## Results on 27 December 2026

**10,256 timed HTTPS requests completed with zero unexpected responses**, including all 80 deliberate rejection checks. This release run finished at 15:00:49 UTC on Windows with Node 22.23.2, 12 available logical processors and 16,087.9 MiB of system memory. Values below describe this run. Keep its JSON alongside this report when comparing subsequent runs.

| Phase | Requests | Peak in flight | Median (ms) | p95 (ms) | p99 (ms) | Requests/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| First page | 216 | 54 | 351.5 | 912.2 | 1,039 | 73.6 |
| Unchanged, HTTP 304 | 648 | 54 | 12.7 | 29.5 | 38.8 | 2,058.3 |
| Mixed writes, retries and reads | 648 | 54 | 120.8 | 291.1 | 363 | 179.8 |
| Deliberate rejection checks | 80 | 16 | 9.1 | 19.5 | 20 | 1,338 |
| Changed cases only | 54 | 54 | 59.5 | 126.3 | 135.9 | 388.9 |
| Continued national pages and one refresh | 101 | 1 | 7 | 8.1 | 9.6 | 140.1 |
| Full national register, one observation | 1 | 1 | 628.7 | — | — | — |
| Sustained reads and conditional polls | 8,508 | 54 | 152.7 | 606.1 | 695.5 | 188.1 |

The sustained run lasted 45.2 seconds and included 2,837 page responses and 5,671 unchanged responses. The mixed workload brought 64 new proposals into view for the intended collectors. Visibility took 550.1 ms at p95 and 568.7 ms at maximum. These are API timings. A browser still needs its next refresh.

After restarting, the same national account saw all 64 approved projects. SQLite integrity and foreign key checks passed. The final database held 10,144 projects, 20,288 parcels, 10,144 documents and 16,088 audit records. The main database file occupied 66.9 MiB.

**Capacity warning.** The single full-register response contained 11,282,099 bytes and coincided with a 558.4 ms event-loop delay. Peak process memory rose from 147.7 MiB before this phase to 205.9 MiB. The sustained phase reached 741.3 ms maximum event-loop delay. For external deployments the legacy unpaged endpoint now requires clients to switch to pages above 250 cases or 4 MiB of stored project data. The one full read was possible on loopback. The browser uses paged and changed-only reads, but still holds the full authorised set for reports.

An earlier development run at 09:46 UTC finished 17,807 total requests without unexpected responses, sustaining 355.2 requests/s with a 231.5 ms p95. Throughput varied substantially across these two runs on a shared workstation. The application and machine conditions were not held constant. Neither figure establishes a capacity guarantee or explains the variation. Compare repeated runs on dedicated infrastructure before choosing service targets.

## Scope

- The driver launches the production Node server in a separate process with a private TLS certificate, certificate verification, the ordinary workflow and a persistent SQLite file. Both processes run on the same PC.
- Preparation creates 10,080 proposals through the encrypted store with two parcels, a coded family entitlement and one tiny synthetic PDF per project. Every fifth group of cases receives an approval. This populates the register across 36 states and union territories, 72 fictional districts and two agencies per district. Fixture seeding is separate from HTTP throughput.
- An administrator invites 54 distinct synthetic users. Each activates over HTTPS with a password and authenticator. The load uses their independent sessions, with 16 agency officers, 16 collectors in the same districts, 16 state officers, three national officers and three national auditors. Setup, activation and restart checks are outside the request timings.
- Four mixed rounds submit 64 new proposals across 16 districts, replay all 64 requests with the same IDs and approve each original once. Every district reader must see exactly one submitted row with the correct version. The visibility clock starts at agency submission and ends at the matching collector response, including the wait for the wave of simultaneous submissions to complete.
- The driver expects 80 controlled denials. It checks incorrect roles, another district's project, stale versions and another account's page and change tokens. A wrong status, missing row, duplicated project, scope error, response above 96 MiB or request exceeding 30 seconds stops the test. A failed run cannot overwrite the previous successful report.
- A national traversal starts before the writes. Its continuation must return exactly the original project IDs once, excluding the new submissions. A subsequent refresh sees the new cases. Change-only queries must return exactly the latest approved version of each visible changed case, with no unrelated records.
- The sustained phase uses 54 concurrent clients without think time for 45 seconds, bounded to 2,000 requests per client. Each alternates approximately one uncached page read with two conditional polls. The volume depends on response speed. All requests in progress at the deadline finish before measurement stops.

## How to interpret the results

Latency includes the loopback HTTPS round trip and JSON decoding. Each percentile uses the nearest rank within its phase. Request rates include waiting for each wave to finish. The report retains per-operation times, response sizes, expected status counts, CPU time, process memory and event-loop delay. Peak memory is cumulative from server startup. The one full-register response is a comparison point and cannot establish a reliable percentile.

These measurements cover a bounded, synthetic, single-host workload. They exclude hosted malware screening, public ingress, browser rendering, real national traffic distributions, large document transfers, external integrations and geographical network latency. A process restart checks local persistence only. It does not exercise host failure, region failover or restoring a separate backup.

Before operational rollout, agree service thresholds with the operating authority. Repeat at projected peak and burst arrival rates from independent machines, with representative attachments and case histories. Include a long-duration soak, login peaks, idle polling, queued alerts, report exports, backup during writes, disk pressure and recovery drills on the intended infrastructure. Capture latency, saturation, queue depth, resource limits, recovery time and acceptable data loss. Reconcile counts and role boundaries again after each fault.
