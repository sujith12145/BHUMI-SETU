# Accessibility and public help

## Public information

Open **Privacy & accessibility** from the staff sign-in or activation screen, the administrator footer or the public bulletin. The English and Hindi views describe staff access, public disclosure, local drafts, retention, requests for help, requests about a record and reporting a data incident. The dialog works without a staff account. It does not submit a complaint or create a case.

Set the following public information for the running service. Have the responsible office approve the wording in the languages it serves. Configuration values appear unchanged when the visitor switches languages.

| Setting | What to provide |
| --- | --- |
| `BHUMI_OPERATOR_NAME` | Name of the organisation responsible for this installation. |
| `BHUMI_SUPPORT_EMAIL` | Monitored public mailbox routed to the appropriate accessibility, records and incident teams. |
| `BHUMI_RETENTION_NOTICE` | Approved retention information for the records handled here, including how to request the applicable schedule. |

The browser fetches only these public fields from `GET /api/v1/support` when help opens. The request omits cookies. A valid address becomes an email link with no prefilled content, identity, URL or record data. If the address is absent or malformed, the dialog directs the visitor to the district office directory or department help desk. Never configure secrets or private contact details in these fields. Confirm a real support route before accepting operational data.

For a correction, erasure or grievance request, the operator should record the request, verify the requester through an approved channel and have the responsible records officer evaluate the applicable rules and any retention holds. Request identification documents only through a secure channel. For a possible exposure, tell the incident team immediately and preserve restricted evidence. Do not send credentials, authentication codes, personal identifiers or case documents by ordinary email.

## Repeat the browser checks

Use the locked dependencies and an installed Chromium browser. Build the web app, then run the script from the project root.

```sh
npm run build
node scripts/test-accessibility.mjs
```

Set `BHUMI_CHROME_PATH` to an installed Chrome executable or install the matching Chromium build with `npx playwright install chromium`. Set `BHUMI_A11Y_DETAILS=1` to print selectors requiring human review. The script creates a fresh local encrypted register and a test administrator with an authenticator. It uses a test-only public notice and a malformed mailbox response to exercise both display paths. It never connects to the operational register or sends an email.

The browser run uses axe-core 4.14.1 with the available WCAG A and AA tags through 2.2. It also checks for horizontal overflow in the document and open dialogs, keyboard entry, focus containment and return, language changes, the masked invitation code, the role guide, and administrator filters. The tested states cover setup, sign-in, account administration, the privacy dialog and the public bulletin at widths of 1366 and 320 CSS pixels. Test results are limited to those states and that browser.

## Remaining human review

Automated checks leave open questions, including text contrast over gradients and imagery. Inspect the sign-in artwork, help links, form labels, secondary text, focus indicators and bulletin header in both languages. The [W3C evaluation guide](https://www.w3.org/WAI/test-evaluate/tools/selecting/) explains why tool output requires review. Use [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and the [Guidelines for Indian Government Websites and Apps](https://guidelines.india.gov.in/) for the wider assessment.

1. Test each role’s complete workflow with keyboard only, NVDA and TalkBack. Verify tab order, focus after dismissal, validation announcements, error recovery, session timeouts and offline recovery.
2. Check high contrast, reduced motion, enlarged and spaced text, 200% and 400% zoom, orientation changes and small-screen reflow. Include generated reports, PDFs, map alternatives, charts, survey forms and uploaded evidence.
3. Test with people who use assistive technologies. Verify the Hindi and English wording and support routes with the operating office. Document each issue, its owner, remediation and retest.
4. Arrange independent review of the deployed site, its documents and content. No accessibility certification or legal determination follows from the automated checks.
