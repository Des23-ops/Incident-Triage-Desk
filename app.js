"use strict";

const caseList = document.querySelector("#case-list");
const caseCount = document.querySelector("#case-count");
const workspace = document.querySelector("#investigation");
const announcement = document.querySelector("#announcement");
const resetDialog = document.querySelector("#reset-dialog");
const resetButton = document.querySelector("#reset");

const newCaseState = () => ({
  opened: new Set(),
  decisions: {},
  rationale: "",
  handoff: "",
  submitted: false
});

let states = CASES.map(newCaseState);
let active = 0;

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[character]));

const dateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Kigali", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});

function formatTime(value) {
  return dateTime.format(new Date(value));
}

function speak(message) {
  announcement.textContent = message;
}

function badge(key) {
  return `<span class="badge ${key}">${CLASSIFICATIONS[key]}</span>`;
}

function renderQueue() {
  const completed = states.filter((state) => state.submitted).length;
  caseCount.textContent = `${completed} of ${CASES.length} handed off`;
  caseList.innerHTML = CASES.map((item, index) => {
    const state = states[index];
    let status = "Not started";
    if (state.submitted) status = "Handoff ready";
    else if (state.opened.size) status = "In progress";

    return `<button type="button" class="case-button" data-case="${index}"
      ${index === active ? 'aria-current="true"' : ""}>
      <span class="case-code">${item.id}</span>
      <span class="case-name">${item.short}</span>
      <span class="case-status">${status}</span>
    </button>`;
  }).join("");
}

function renderEvidence(item, state) {
  return item.checks.map((check) => {
    const opened = state.opened.has(check.id);
    return `<article class="evidence-card ${opened ? "is-open" : ""}">
      <div class="evidence-heading">
        <div>
          <h4>${check.label}</h4>
          <p>${check.purpose}</p>
        </div>
        <button type="button" id="reveal-${check.id}" class="secondary reveal"
          data-check="${check.id}" ${opened ? 'aria-disabled="true"' : ""}
          ${opened ? `aria-describedby="result-${check.id}"` : ""}>
          ${opened ? "Revealed" : "Reveal evidence"}
          <span class="sr-only"> for ${check.label}</span>
        </button>
      </div>
      ${opened ? `<div class="evidence-result" id="result-${check.id}">
        <div class="record-source">${check.source} · ${formatTime(check.at)}</div>
        <p>${check.finding}</p>
        ${badge(check.signal)}
        <p class="finding">${check.supports}</p>
      </div>` : ""}
    </article>`;
  }).join("");
}

function renderTimeline(item, reviewed) {
  const events = [...reviewed, {
    at: item.opened, source: "Initial help-desk ticket", affected: item.scope,
    label: "Ticket opened"
  }].sort((left, right) => new Date(left.at) - new Date(right.at));

  return events.map((event) => `<li>
    <time datetime="${event.at}">${formatTime(event.at)}</time>
    <div><strong>${event.label}</strong><span>${event.affected} · ${event.source}</span></div>
  </li>`).join("");
}

function option(value, label, current) {
  return `<option value="${value}" ${current === value ? "selected" : ""}>${label}</option>`;
}

function renderDecisions(item, state) {
  return item.tracks.map((track) => {
    const decision = state.decisions[track.id] ?? {};
    return `<fieldset class="decision-track">
      <legend>${track.label}</legend>
      <div class="fields">
        <div>
          <label for="class-${track.id}">Assessment</label>
          <select required id="class-${track.id}" name="${track.id}-classification">
            <option value="">Select an assessment</option>
            ${Object.entries(CLASSIFICATIONS).map(([key, label]) => option(key, label, decision.classification)).join("")}
          </select>
        </div>
        <div>
          <label for="action-${track.id}">Next step</label>
          <select required id="action-${track.id}" name="${track.id}-action">
            <option value="">Select a next step</option>
            ${track.actions.map((action) => option(action.id, action.text, decision.action)).join("")}
          </select>
        </div>
      </div>
    </fieldset>`;
  }).join("");
}

function renderDebrief(item, state) {
  return item.tracks.map((track) => {
    const decision = state.decisions[track.id];
    const recommendation = track.actions.find((action) => action.id === track.recommended);
    const missing = item.checks.filter((check) => track.evidence.includes(check.id) && !state.opened.has(check.id));
    const agrees = decision.classification === track.expected && decision.action === track.recommended;
    let feedback = "Your assessment or route differs from the suggested path. Compare your reasoning to the evidence.";
    if (missing.length) feedback = `Review these records before settling on a decision: ${missing.map((check) => check.label).join("; ")}.`;
    else if (agrees) feedback = "Your assessment and route align with the reviewed evidence.";

    return `<div class="debrief-track">
      <h4>${track.label}</h4>
      ${badge(track.expected)}
      <p><strong>Suggested recipient:</strong> ${recommendation.recipient}. ${recommendation.next}</p>
      <p class="finding">${feedback}</p>
    </div>`;
  }).join("");
}

function render(focusId) {
  const item = CASES[active];
  const state = states[active];
  const reviewed = item.checks.filter((check) => state.opened.has(check.id));
  const pending = item.checks.filter((check) => !state.opened.has(check.id));
  renderQueue();
  workspace.innerHTML = `
    <article class="ticket">
      <div class="ticket-meta"><span class="ticket-id">${item.id}</span><span>${item.area}</span></div>
      <h2 id="ticket-heading" tabindex="-1">${item.title}</h2>
      <p class="ticket-details">${item.scope} · Reported by ${item.reporter}</p>
      <p class="ticket-body">${item.ticket}</p>
    </article>

    <section class="panel" aria-labelledby="evidence-title">
      <div class="panel-heading">
        <div><h3 id="evidence-title">Evidence and troubleshooting</h3><p>Choose a check to reveal one record.</p></div>
        <span class="count">${reviewed.length} / ${item.checks.length} reviewed</span>
      </div>
      <div class="evidence-list">${renderEvidence(item, state)}</div>
    </section>

    <section class="panel" aria-labelledby="timeline-title">
      <div class="panel-heading"><div><h3 id="timeline-title">Timeline</h3><p>Reviewed records in chronological order · UTC+02:00</p></div></div>
      <ol class="timeline">${renderTimeline(item, reviewed)}</ol>
    </section>

    <section class="panel" aria-labelledby="decision-title">
      <div class="panel-heading"><div><h3 id="decision-title">Triage decision</h3><p>Choose an assessment and a route for each issue.</p></div></div>
      <div class="missing"><strong>Still to verify</strong>
        <p>${pending.length ? `Unreviewed checks: ${pending.map((check) => check.label).join("; ")}.` : "All bundled records reviewed."}</p>
        <p>${item.missing}</p>
      </div>
      <form id="decision-form">
        ${renderDecisions(item, state)}
        <label for="rationale">Your reasoning</label>
        <textarea required maxlength="700" id="rationale" name="rationale" rows="3"
          placeholder="Which evidence supports your decision? What is still uncertain?">${escapeHtml(state.rationale)}</textarea>
        <p id="validation" class="validation" role="alert" hidden></p>
        <button type="submit" class="primary">Generate handoff</button>
      </form>
    </section>

    ${state.handoff ? `<section class="panel handoff" id="result" aria-labelledby="handoff-title">
      <div class="panel-heading"><div><h3 id="handoff-title" tabindex="-1">Handoff note</h3><p>Review before sharing. The demo does not send messages.</p></div>
        <button type="button" id="copy-note" class="primary" data-copy>Copy handoff note</button>
      </div>
      <label class="sr-only" for="handoff-text">Generated handoff note</label>
      <textarea readonly id="handoff-text" rows="12" spellcheck="false">${escapeHtml(state.handoff)}</textarea>
      <p class="copy-status" id="copy-status" role="status"></p>
      <div class="debrief"><h3>Debrief</h3><p>${item.debrief}</p>${renderDebrief(item, state)}</div>
    </section>` : ""}
  `;
  if (focusId) document.getElementById(focusId)?.focus();
}

function markDraft(state) {
  if (!state.handoff) return;
  state.handoff = "";
  state.submitted = false;
  document.querySelector("#result")?.remove();
  speak("Investigation updated. Generate a new handoff to reflect the changes.");
  renderQueue();
}

function buildHandoff(item, state) {
  const reviewed = item.checks.filter((check) => state.opened.has(check.id))
    .sort((left, right) => new Date(left.at) - new Date(right.at));
  const pending = item.checks.filter((check) => !state.opened.has(check.id));
  return [
    `TRAINING HANDOFF · ${item.id} · ${item.title}`,
    `Impact: ${item.impact}`,
    `Reported by: ${item.reporter} · ${formatTime(item.opened)} UTC+02:00`,
    "",
    "Assessment, next action, and recipient",
    ...item.tracks.flatMap((track) => {
      const decision = state.decisions[track.id];
      const action = track.actions.find((entry) => entry.id === decision.action);
      return [
        `- ${track.label}: ${CLASSIFICATIONS[decision.classification]}`,
        `  Recipient: ${action.recipient}`,
        `  Next action: ${action.next}`
      ];
    }),
    "",
    "Evidence and checks performed (UTC+02:00)",
    ...reviewed.map((check) => `- ${formatTime(check.at)} · ${check.label} · ${check.affected} · ${check.source}: ${check.finding}`),
    "",
    `Analyst reasoning: ${state.rationale.trim()}`,
    ...(pending.length ? [`Checks not yet reviewed: ${pending.map((check) => check.label).join("; ")}.`] : []),
    `Still to verify: ${item.missing}`
  ].join("\n");
}

async function copyHandoff() {
  const note = document.querySelector("#handoff-text");
  const status = document.querySelector("#copy-status");
  const button = document.querySelector("#copy-note");

  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(note.value);
    status.textContent = "Handoff copied.";
    return;
  } catch {
    note.focus();
    note.select();
  }

  try {
    if (document.execCommand("copy")) {
      button.focus();
      status.textContent = "Handoff copied.";
      return;
    }
  } catch {
    // The selected note remains available for manual copying.
  }
  status.textContent = "Note selected. Press Ctrl+C or Command+C to copy.";
}

caseList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-case]");
  if (!button) return;
  active = Number(button.dataset.case);
  render("ticket-heading");
});

workspace.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-copy")) {
    void copyHandoff();
    return;
  }
  const checkId = button.dataset.check;
  if (!checkId || button.getAttribute("aria-disabled") === "true") return;
  const state = states[active];
  state.opened.add(checkId);
  markDraft(state);
  render(button.id);
  const label = CASES[active].checks.find((check) => check.id === checkId).label;
  speak(`Evidence revealed: ${label}. The timeline has been updated.`);
});

workspace.addEventListener("input", (event) => {
  const target = event.target;
  const state = states[active];
  if (target.id === "rationale") {
    target.setCustomValidity("");
    state.rationale = target.value;
    markDraft(state);
  }
  if (target.matches("select")) {
    const [track, field] = target.name.split("-");
    state.decisions[track] ??= {};
    state.decisions[track][field] = target.value;
    markDraft(state);
  }
});

workspace.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const state = states[active];
  const rationale = form.elements.rationale;
  if (!rationale.value.trim()) {
    rationale.setCustomValidity("Enter your reasoning before generating a handoff.");
    rationale.reportValidity();
    return;
  }
  if (!state.opened.size) {
    const error = document.querySelector("#validation");
    error.textContent = "Reveal at least one evidence record before generating a handoff.";
    error.hidden = false;
    return;
  }

  const item = CASES[active];
  const values = new FormData(form);
  state.rationale = rationale.value;
  for (const track of item.tracks) {
    state.decisions[track.id] = {
      classification: values.get(`${track.id}-classification`),
      action: values.get(`${track.id}-action`)
    };
  }
  state.handoff = buildHandoff(item, state);
  state.submitted = true;
  render("handoff-title");
  speak("Handoff note and debrief are ready.");
});

resetButton.addEventListener("click", () => {
  resetDialog.returnValue = "";
  resetDialog.showModal();
});

resetDialog.addEventListener("close", () => {
  if (resetDialog.returnValue !== "reset") return;
  states = CASES.map(newCaseState);
  active = 0;
  render("ticket-heading");
  speak("Demo reset. All three cases are ready to start.");
});

render();
