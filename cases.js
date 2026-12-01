"use strict";

const CASES = [
  {
    id: "IT-1042",
    short: "OneDrive and an MFA prompt",
    area: "Network · Identity",
    title: "OneDrive stopped syncing at Cedar Branch",
    opened: "2026-10-06T09:02:00+02:00",
    scope: "Cedar Branch · Three staff",
    reporter: "Mara Vale, branch coordinator",
    ticket: "Three people at Cedar Branch say OneDrive is stuck on “Sync pending”. One of them, Nia Cole, also received an MFA approval prompt while away from her laptop. She denied it. Is this one incident or two?",
    impact: "Three Cedar Branch staff cannot sync files. One staff member reported an unexpected MFA prompt.",
    checks: [
      {
        id: "scope", label: "Compare locations and services",
        purpose: "Check whether the symptoms point to one device, one branch, or a wider service outage.",
        at: "2026-10-06T09:04:00+02:00", source: "Service health and help desk", affected: "Head Office · Cedar Branch · Flint Branch",
        finding: "OneDrive is working at Head Office and Flint Branch. All three sync tickets came from Cedar Branch. The sample Microsoft 365 service-health panel shows no active OneDrive advisory.",
        signal: "routine", supports: "The sync issue appears branch-specific. Service health can lag, so a broader outage is still possible."
      },
      {
        id: "network", label: "Review branch network and change records",
        purpose: "Check whether network degradation lines up with the sync failures.",
        at: "2026-10-06T08:55:00+02:00", source: "Branch gateway monitor · CHG-092", affected: "Cedar Branch",
        finding: "The branch switched to its backup internet link at 08:55. The monitor recorded intermittent packet loss from 08:56. Staff first noticed the sync failures at 08:58.",
        signal: "routine", supports: "The timing makes degraded connectivity a plausible cause. A sync re-test after the link stabilises is still needed."
      },
      {
        id: "identity", label: "Review the sign-in and MFA record",
        purpose: "Check whether the prompt is associated with a sign-in the user recognises and whether access was granted.",
        at: "2026-10-06T09:01:00+02:00", source: "Sample Entra sign-in log", affected: "Nia Cole",
        finding: "The sign-in record shows an unrecognised browser, an MFA denial, and a failed result. No successful sign-in appears for this event. The exported window ends at 09:03.",
        signal: "security", supports: "The unsolicited prompt merits identity-security review. A failed event does not establish account compromise or rule out later activity."
      },
      {
        id: "callback", label: "Confirm the prompt with the user",
        purpose: "Verify what the user was doing and whether they approved a request or shared information.",
        at: "2026-10-06T09:09:00+02:00", source: "Help-desk callback via staff directory", affected: "Nia Cole",
        finding: "Nia confirms she did not initiate a sign-in, denied the prompt, and did not share a password or MFA code. The other two staff did not report prompts.",
        signal: "security", supports: "There is one reported identity event. Its proximity to the sync failures alone does not establish a connection."
      }
    ],
    tracks: [
      {
        id: "sync", label: "OneDrive sync failure", expected: "routine", recommended: "network",
        evidence: ["scope", "network"],
        actions: [
          {id: "network", text: "Route to network operations for a link check and sync re-test", recipient: "Network operations", next: "Review the backup link and re-test OneDrive after connectivity stabilises."},
          {id: "service", text: "Route to Microsoft 365 support for broader service checks", recipient: "Microsoft 365 support", next: "Check for wider impact and capture a new service-health snapshot."},
          {id: "triage", text: "Keep with the service desk for more evidence", recipient: "Service desk", next: "Collect more reports and check whether another site is affected."}
        ]
      },
      {
        id: "mfa", label: "Unexpected MFA prompt", expected: "security", recommended: "identity",
        evidence: ["identity", "callback"],
        actions: [
          {id: "identity", text: "Escalate to identity security and preserve the event details", recipient: "Identity security", next: "Review the related sign-in window and confirm whether any sessions or access changes need follow-up."},
          {id: "triage", text: "Ask the service desk for a wider sign-in record", recipient: "Service desk lead", next: "Request the related sign-in records and document the user’s report."},
          {id: "network", text: "Route with the branch network ticket", recipient: "Network operations", next: "Compare the event timing with the branch outage and record whether they appear linked."}
        ]
      }
    ],
    missing: "A successful sync re-test and a wider sign-in log window are still needed. The sample records do not establish a common cause.",
    debrief: "Open two linked tickets. Route the branch sync issue to network operations and hand off the unexpected MFA prompt to identity security. This lets one team restore service while the other checks the account activity independently."
  },
  {
    id: "IT-1051",
    short: "Restricted SharePoint access",
    area: "Microsoft 365 · Access",
    title: "New staff member can’t open a finance folder",
    opened: "2026-10-07T10:14:00+02:00",
    scope: "Head Office · One staff member",
    reporter: "Eli Rowan, finance assistant",
    ticket: "Eli can open the Finance SharePoint site, but the restricted Month-end Review folder returns “Access denied”. His manager says an access request was approved yesterday.",
    impact: "One new finance assistant is blocked from month-end work. The parent SharePoint site remains accessible.",
    checks: [
      {
        id: "approval", label: "Check the approved access request",
        purpose: "Verify the identity, requested resource, permission level, and authorising decision.",
        at: "2026-10-06T15:21:00+02:00", source: "Access request AR-118", affected: "Eli Rowan · Month-end Review",
        finding: "The folder owner approved read access for Eli’s work account on 6 October. The request authorises membership in the Finance Review Readers group and is marked approved, awaiting fulfilment.",
        signal: "routine", supports: "The record supplies the intended scope. The access administrator still needs to verify the request before carrying out the change."
      },
      {
        id: "membership", label: "Compare actual group membership",
        purpose: "Check whether the recorded approval has been applied for the right account.",
        at: "2026-10-07T10:18:00+02:00", source: "Sample Entra group export", affected: "Eli Rowan · Finance Review Readers",
        finding: "Eli’s account appears in Finance Staff. It is absent from Finance Review Readers. The export uses the same account identifier as the access request.",
        signal: "routine", supports: "A missing group assignment plausibly explains the denied access."
      },
      {
        id: "folder", label: "Review folder permissions",
        purpose: "Check whether the folder is meant to be restricted and what grants access.",
        at: "2026-10-07T10:22:00+02:00", source: "SharePoint access snapshot", affected: "Month-end Review folder",
        finding: "The folder has unique permissions. Finance Review Readers grants read access. The ticket window shows no unexpected sharing changes.",
        signal: "routine", supports: "The current restriction is expected. A narrowly scoped group assignment matches the approved request."
      },
      {
        id: "retest", label: "Check fulfilment and re-test status",
        purpose: "Determine whether anyone has implemented or verified the change.",
        at: "2026-10-07T10:25:00+02:00", source: "Service desk change queue", affected: "AR-118 · Head Office",
        finding: "No implementation entry or successful access re-test is recorded. The ticket remains open.",
        signal: "unresolved", supports: "The likely cause is identified, but there is no evidence that access has been restored."
      }
    ],
    tracks: [{
      id: "access", label: "Restricted folder access", expected: "routine", recommended: "owner",
      evidence: ["approval", "membership", "folder"],
      actions: [
        {id: "owner", text: "Route the verified request for authorised group fulfilment", recipient: "SharePoint owner / access administrator", next: "Verify AR-118, approve or fulfil the scoped read-only group assignment under the access process, then have Eli re-test the folder."},
        {id: "security", text: "Escalate to security for suspected unauthorised changes", recipient: "Security operations", next: "Review the folder audit records for unusual permissions changes."},
        {id: "triage", text: "Keep with the service desk to collect permission evidence", recipient: "Service desk", next: "Confirm the requested account, approval and group membership before routing the change."}
      ]
    }],
    missing: "Confirm the group assignment was applied and Eli can open the folder with the approved read-only access.",
    debrief: "Compare the approval, the account on the membership export, and the folder’s actual permissions. Send the scoped request through the authorised access process, then confirm access with Eli before closing."
  },
  {
    id: "IT-1063",
    short: "Backup restore discrepancy",
    area: "Backup · Recovery",
    title: "Backup succeeded, but a sample restore failed",
    opened: "2026-10-08T08:30:00+02:00",
    scope: "Flint Branch · Shared operations folder",
    reporter: "Jo Ellis, operations coordinator",
    ticket: "The nightly backup dashboard is green. In a scheduled recovery check, one sample file restored to a test folder failed integrity verification. Can the backup be relied on?",
    impact: "Recovery of one sampled file could not be verified. The extent of the problem across the backup is unknown.",
    checks: [
      {
        id: "job", label: "Review the backup job record",
        purpose: "Confirm exactly what the dashboard status measures.",
        at: "2026-10-08T02:12:00+02:00", source: "Backup console · Job BK-442", affected: "Flint Branch operations share",
        finding: "The scheduled backup job completed with status Success and produced a restore point. The job did not run a restore verification test.",
        signal: "routine", supports: "The job status confirms completion. The restore drill is the independent check of recovery."
      },
      {
        id: "compare", label: "Compare sample restore checksums",
        purpose: "Verify whether recovered bytes match the reference for the same backup point.",
        at: "2026-10-08T08:24:00+02:00", source: "Restore drill · Comparison report", affected: "operations-roster.csv",
        finding: "The isolated restore completed. The recovered file’s checksum differs from the checksum recorded for the sample at the same backup point. A second sample passed.",
        signal: "unresolved", supports: "One file failed the integrity comparison. The result does not establish the cause or the condition of the entire backup."
      },
      {
        id: "context", label: "Check the restore scope and open findings",
        purpose: "Confirm whether production files were affected and what validation is still outstanding.",
        at: "2026-10-08T08:36:00+02:00", source: "Recovery test worksheet", affected: "Flint Branch · Isolated test folder",
        finding: "The drill used an isolated test folder; production files were unchanged. The destination was checked for the correct file. No approved repeat restore or wider sample check has been documented.",
        signal: "unresolved", supports: "Recoverability is unresolved. Preserve the test evidence and arrange a repeat check with the backup owner."
      }
    ],
    tracks: [{
      id: "restore", label: "Backup recoverability", expected: "unresolved", recommended: "backup",
      evidence: ["job", "compare", "context"],
      actions: [
        {id: "backup", text: "Escalate the failed verification to the backup owner", recipient: "Backup and recovery owner", next: "Preserve the job and comparison records. Arrange an approved repeat restore and a wider sample check before relying on this restore point."},
        {id: "close", text: "Close based on the successful backup job", recipient: "Service desk", next: "Record the green job status and close the backup ticket."},
        {id: "security", text: "Request a security review for suspected tampering", recipient: "Security operations", next: "Ask for corroborating evidence before treating the mismatch as deliberate tampering."}
      ]
    }],
    missing: "An authorised repeat restore, a wider sample check, and a verified explanation for the mismatch are still missing.",
    debrief: "Record the backup job and restore result separately. Treat the restore point as unverified, preserve the comparison evidence, and escalate for an authorised repeat restore and wider validation."
  }
];

const CLASSIFICATIONS = {
  routine: "Likely routine IT issue",
  security: "Possible security incident",
  unresolved: "Unresolved / needs more evidence"
};
