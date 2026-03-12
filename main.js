/* ─────────────────────────────────────────
   SkillBridge v5 — main.js
   ───────────────────────────────────────── */

const screens = [
  'screen-login',
  'screen-student-dash',
  'screen-assignment',
  'screen-tutor',
  'screen-teacher-dash',
  'screen-mentor-cohort',
  'screen-mentor-reflections',
  'screen-admin'
];
let current = 0;
let submitted = false;  // tracks whether student has submitted

/* ─── ROLE SELECTION ─────────────────────── */
const roleDesc = {
  student: "Students work through structured assignment stages. Each draft, reflection, and session is recorded as part of a developmental record.",
  teacher: "Teachers manage course assignments and monitor student process. Mentors guide cohorts using Development Index and reflection data.",
  admin:   "Administrators manage institutional structure, enrollment, user roles, and access governance reports across all departments."
};
const loginDest = { student:'screen-student-dash', teacher:'screen-teacher-dash', admin:'screen-admin' };
let currentRole = 'student';

function selectRole(el, role) {
  document.querySelectorAll('.role-opt').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  document.getElementById('role-desc').textContent = roleDesc[role];
  currentRole = role;
}
function loginGo() { goTo(loginDest[currentRole] || 'screen-student-dash'); }

/* ─── SCREEN NAVIGATION ──────────────────── */
function goTo(id) {
  const prev = document.querySelector('.screen.active');
  if (prev) { prev.classList.add('exit'); setTimeout(() => prev.classList.remove('exit','active'), 280); }
  const next = document.getElementById(id);
  if (next) setTimeout(() => next.classList.add('active'), 50);
  current = screens.indexOf(id);
  if (current < 0) current = 0;
  updateDots();
}
function updateDots() {
  document.querySelectorAll('.screen-dot').forEach((d, i) => d.classList.toggle('current', i === current));
}

/* ─── MODAL MANAGEMENT ───────────────────── */
function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function closeModalOnBg(e, id) { if (e.target === document.getElementById(id)) closeModal(id); }

/* ─── TOAST ──────────────────────────────── */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg || '';
  t.style.opacity = '1';
  setTimeout(() => t.style.opacity = '0', 2600);
}

/* ─── WORD COUNTER (fix #3) ──────────────── */
function updateWordCount(textarea) {
  const words = textarea.value.trim() === '' ? 0 : textarea.value.trim().split(/\s+/).length;
  const counter = textarea.parentElement.querySelector('.refl-word-count');
  if (!counter) return;
  counter.textContent = words + ' / 40 words minimum';
  counter.classList.remove('met', 'partial');
  if (words >= 40)     counter.classList.add('met');
  else if (words > 0)  counter.classList.add('partial');
}

/* ─── SUBMISSION — DRAFT (fix #6 + professor feedback) ── */
function submitDraft() {
  // Build and show the modal for a draft submission with AI notice
  const notice = document.getElementById('submit-ai-notice');
  const noticeLabel = document.getElementById('submit-ai-notice-label');
  const noticeBody = document.getElementById('submit-ai-notice-body');

  document.getElementById('submit-modal-title').textContent = 'Draft v4 submitted.';
  document.getElementById('submit-modal-sub').textContent = 'Your development continues. One stage remains.';
  document.getElementById('submit-draft-count').textContent = '4';

  // AI notice — draft tone: informational, forward-looking
  notice.className = 'ai-notice draft';
  noticeLabel.textContent = 'AI session data recorded';
  noticeBody.innerHTML = `
    11 AI tutor queries were recorded during this draft stage. A proportion were identified as surface-level.
    Your reflection response on AI use will be reviewed alongside this data before final submission.
    <strong style="display:block;margin-top:6px;">Before your final submission, ensure that all AI-assisted claims have been independently verified through your research notes.</strong>
  `;

  openModal('modal-submit-complete');
}

/* ─── SUBMISSION — FINAL (fix #6 + professor feedback) ── */
function submitFinal() {
  // State change: update dashboard to show "Submitted" (fix #6)
  submitted = true;
  updateDashboardAfterSubmit();

  const notice = document.getElementById('submit-ai-notice');
  const noticeLabel = document.getElementById('submit-ai-notice-label');
  const noticeBody = document.getElementById('submit-ai-notice-body');

  document.getElementById('submit-modal-title').textContent = 'Your work has been submitted.';
  document.getElementById('submit-modal-sub').textContent = 'Your development continues.';
  document.getElementById('submit-draft-count').textContent = '4';

  // AI notice — final tone: clear, honest, not punitive
  notice.className = 'ai-notice final';
  noticeLabel.textContent = 'AI usage pattern — noted in your record';
  noticeBody.innerHTML = `
    Your AI tutor session data (11 queries, question quality 7.2/10) has been recorded as part of this submission's process record.
    <strong style="display:block;margin-top:6px;color:var(--flag-a);">This pattern has been flagged for your faculty mentor's review alongside your reflection responses.</strong>
    <span style="display:block;margin-top:5px;font-size:11px;color:var(--ink-muted);">This does not affect your grade directly. Your mentor will consider this alongside the full context of your work.</span>
  `;

  openModal('modal-submit-complete');
}

/* ─── DASHBOARD STATE CHANGE AFTER SUBMIT (fix #6) ── */
function updateDashboardAfterSubmit() {
  if (!submitted) return;

  // Update stage label
  const stageLabel = document.getElementById('dash-stage-label');
  if (stageLabel) stageLabel.textContent = 'History 101 · Submitted — awaiting Stage 4';

  // Update progress bar
  const prog = document.getElementById('dash-prog');
  if (prog) { prog.style.width = '75%'; prog.classList.remove('warm'); }

  // Update action text
  const action = document.getElementById('dash-action');
  if (action) { action.textContent = 'Submitted'; action.style.color = 'var(--forest)'; }

  // Update due text
  const due = document.getElementById('dash-due');
  if (due) due.textContent = 'Final submission — March 14';

  // Update assignment list row
  const listStage = document.getElementById('dash-list-stage');
  if (listStage) listStage.textContent = 'Stage 3 submitted';

  const listProg = document.getElementById('dash-list-prog');
  if (listProg) { listProg.style.width = '75%'; listProg.classList.remove('warm'); }

  const listDue = document.getElementById('dash-list-due');
  if (listDue) listDue.textContent = 'Final due March 14';

  const listPill = document.getElementById('dash-list-pill');
  if (listPill) { listPill.textContent = 'Draft submitted'; listPill.className = 'label-pill lp-forest'; }

  const dot = document.getElementById('dash-asgn-dot');
  if (dot) dot.style.background = 'var(--forest)';

  // Update deadline card
  const deadlineTitle = document.getElementById('dash-deadline-title');
  if (deadlineTitle) deadlineTitle.textContent = 'Friday, March 14';
  const deadlineSub = document.getElementById('dash-deadline-sub');
  if (deadlineSub) deadlineSub.textContent = '11:59 PM · Final submission';
  const deadlineLabel = document.getElementById('dash-deadline-label');
  if (deadlineLabel) { deadlineLabel.textContent = 'Final draft due'; deadlineLabel.className = 'label-pill lp-forest'; }

  // Mentor note on stage ribbon
  const ribbon = document.querySelector('#screen-student-dash .stage-ribbon div:first-child');
  if (ribbon) ribbon.innerHTML = '<span style="font-weight:600;">Stage 3 submitted</span> — The Causes of World War I &nbsp;&middot;&nbsp; History 101 &nbsp;&middot;&nbsp; Stage 4 opens March 14';
}

function returnToDash() {
  updateDashboardAfterSubmit();
  goTo('screen-student-dash');
}

/* ─── AI TUTOR CHAT ──────────────────────── */
const aiTerms = ['ai','chatgpt','outline','generated','wrote for me','used ai','helped me write'];
function sendMsg() {
  const inp = document.getElementById('chat-input-field');
  const val = inp.value.trim();
  if (!val) return;
  const msgs = document.getElementById('chat-messages');

  const userMsg = document.createElement('div');
  userMsg.className = 'msg msg-student';
  userMsg.innerHTML = `<div class="msg-label student">You</div><div class="msg-bubble mb-student">${val}</div>`;
  msgs.appendChild(userMsg);
  inp.value = '';
  msgs.scrollTop = msgs.scrollHeight;

  const isAI = aiTerms.some(k => val.toLowerCase().includes(k));
  setTimeout(() => {
    const tutor = document.createElement('div');
    tutor.className = 'msg msg-tutor';
    const principle = isAI
      ? `<div class="principle-box visible">Academic practice requires that reasoning drawn from any external source — including AI — be independently confirmed before inclusion in scholarly work.</div>`
      : '';
    tutor.innerHTML = `<div class="msg-label">Tutor</div><div class="msg-bubble mb-tutor">That is a useful direction. What does your Stage 2 research contain that specifically supports that position? Identify one piece of evidence from your notes before we continue.</div>${principle}`;
    msgs.appendChild(tutor);
    msgs.scrollTop = msgs.scrollHeight;
  }, 850);
}

/* ─── REFLECTION AI TRIGGER ──────────────── */
const reflTerms = ['ai','tutor','chatgpt','outline','generated','drafted','wrote','suggested'];
function checkAIReflection(textarea) {
  const val = textarea.value.toLowerCase();
  const hit = reflTerms.some(k => val.includes(k));
  document.getElementById('refl-followup-ai').classList.toggle('visible', hit);
}

/* ─── REFLECTION CARD TOGGLE (mentor screen) */
function toggleReflCard(header) {
  const body = header.nextElementSibling;
  const isOpen = body.style.display !== 'none';
  body.style.display = isOpen ? 'none' : 'block';
  const hint = header.querySelector('div:last-child div:last-child');
  if (hint) hint.textContent = isOpen ? 'Expand' : 'Collapse';
}

/* ─── KEYBOARD NAVIGATION ────────────────── */
document.addEventListener('keydown', e => {
  if (document.querySelector('.overlay.open')) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { current = Math.min(current+1, screens.length-1); goTo(screens[current]); }
  if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { current = Math.max(current-1, 0); goTo(screens[current]); }
});
