# Incident Triage Desk

An independent portfolio project for first-line IT support. Review fictional help-desk, network, Microsoft 365 and recovery records for Alder Reach Services, an organisation with a head office and two branches.

A single ticket can contain symptoms with different causes. This simulator lets an analyst disclose evidence one record at a time, compare the timing and scope, make a decision, and leave the next team a usable handoff. The debrief explains what the available evidence supports and what still needs checking.

## Screenshots

| Desktop investigation | Mobile case queue |
| --- | --- |
| ![Desktop case queue and reviewed evidence](./screenshots/investigation.png) | ![Mobile case queue and ticket](./screenshots/mobile.png) |

[View the generated handoff and debrief](./screenshots/handoff.png).

## Run locally

Open `index.html` in a browser. For the most predictable clipboard behaviour, use a local HTTP server.

**Terminal in the project root** · starts a local file server · expected result: the desk opens at http://localhost:8000/ · serves files without changing them.

```sh
python -m http.server 8000 --bind localhost
```

If your Python command is `python3` or `py`, use that command in place of `python`. Press Ctrl+C in the terminal to stop the server.

The app uses HTML, CSS and vanilla JavaScript. Cases are bundled, and draft work stays in the current browser tab until reload. The **Reset demo** control clears all cases after confirmation. The handoff remains inside the browser until copied.

## Publish on GitHub Pages

1. Create a public repository named `incident-triage-desk`.
2. Add the **contents** of this directory to the root of its `main` branch. Include `index.html`, `assets/`, `screenshots/`, `README.md`, and `.nojekyll`.
3. Open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**, then **main** and **/(root)**. Click **Save**.
4. Use **Visit site** when GitHub Pages reports a successful deployment. Open a case, reveal evidence and try copying a handoff from the published URL.

[GitHub Pages publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Manual tests

For each case, start with only the initial ticket in the timeline. Reveal the listed checks in any order, enter the assessment and next step, write a brief reason, and generate the handoff. Use **Copy handoff note** and paste into a plain-text editor to check it.

| Case | What to do | Expected result |
| --- | --- | --- |
| **IT-1042 · OneDrive and MFA** | Reveal all four checks, starting with the MFA record and ending with the branch network record. Mark sync as **Likely routine IT issue** and route it to network operations. Mark MFA as **Possible security incident** and route it to identity security. | The timeline is chronological regardless of reveal order. The handoff contains two assessments and recipients. The debrief recommends linked tickets and identifies a wider sign-in review and sync re-test as outstanding. |
| **IT-1051 · SharePoint access** | Review the approval, group membership, folder permissions and fulfilment status. Select **Likely routine IT issue** and route the request for authorised group fulfilment. | The handoff identifies the approved read-only group, the missing membership and the need to verify fulfilment with the user. The recipient is the SharePoint owner or access administrator. |
| **IT-1063 · Failed backup restore verification** | Review the backup job, checksum comparison and restore scope. Select **Unresolved / needs more evidence** and escalate to the backup owner. | The handoff distinguishes the successful backup job from the failed sample integrity check, records the unknown scope and requests an approved repeat restore and wider sample check. |

## Verification checklist

### Passed in Chromium 158

- [x] Completed all three scenarios from ticket opening through handoff and debrief.
- [x] Revealed one record at a time and checked that the timeline sorts by timestamp after out-of-order review.
- [x] Confirmed the OneDrive case generates independent network and identity handoffs.
- [x] Tested an incomplete evidence set, a decision that differs from the debrief, and regeneration after editing.
- [x] Copied the generated note in each scenario and compared the clipboard text with the full note. With clipboard methods disabled, confirmed the app selects the note and shows manual copy instructions.
- [x] Checked keyboard activation of the skip link and evidence controls, focus after case changes and handoff generation, and both cancelling and confirming a reset.
- [x] Checked the 1440 px desktop and 390 px mobile layouts. No horizontal scrolling at the tested mobile width.
- [x] Opened the local file and served the app at a repository subpath. The tested workflow made no external requests and raised no JavaScript errors.

### Still to check

- [ ] Confirm the first deployment at the actual GitHub Pages URL, including browser clipboard permissions.
- [ ] Repeat the manual tests on other browsers and with a screen reader.
