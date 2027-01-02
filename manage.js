// ─── THE MANAGEMENT APP (v37.58, design step 4) ──────────────────────────────
// Tony's own view of every household (family, test or beta — each copy has its
// own database; v37.71: the other copies' through the Worker): who is in it, what its AI has cost this month and the
// two before, its allowance (which he can change), who it is linked with, how
// many new households its ✉️ share link brought, and when anyone last opened
// the app. Loaded only when he opens it (⚙️ → 📊 Households); nobody else can
// read any of it — the database rules (appAdmin) and the Worker (OWNER_EMAILS)
// both check that it is him. It never reads anyone's recipes.
(function () {
  'use strict';
  // v39.07 — Tony, 29 Oct: "add an option in the Admin's Households page to hide the deleted accounts" — and the family
  // copy's old households, moved to the beta on 13 Oct, whose database was cleared on 20 Oct (the server keeps their
  // spending and last report). Remembered on this device.
  var GONE_KEY = 'mkn_manage_hide_gone';
  var S = { rows: [], sort: 'month', dir: -1, q: '', meter: null, meterError: '', loadError: '', open: null, loading: false,
            hideGone: (function () { try { return localStorage.getItem(GONE_KEY) === '1'; } catch (e) { return false; } })(),
            tab: 'households', notes: null, notesError: '', noteFilter: 'open', founding: null,
            replies: {}, replying: null, replyDraft: '', replySending: false,
            errors: null, errorsError: '', errFilter: 'open', useCopy: '',   // v38.15
            picked: {},   // v38.16 — the notes ticked for 📋 Copy reports (v38.88: and 🗑 Delete selected)
            errPicked: {},   // v38.88 — the error reports ticked for 🗑 Delete selected
            survey: null, surveyError: '',   // v38.18 — 📝 the end-of-beta question
            invFilter: 'open', invited: {},   // v39.61 — ✉️ Beta invitation requests: which shown; the addresses invited before
            invPicked: {}, invSay: '', invSending: false,   // v40.94 — the requests ticked for ✉️ Invite the chosen; how it went
            autoInv: null,                 // v40.95 — 🤖 Automatic invitations: on or off (as the server says)
            lines: {}, allLines: false,    // v39.88 — the households' lines opened (one at a time), or all of them
            closed: {},                    // v39.98 — with all of them open, the ones folded again by their ▾
            copied: null };                // v39.98 — the address or identifier just copied (it says so a moment)
  var _copiedT = null;
  // v39.88 — Tony, 16 Nov: "Make the sorting persistent. The sorting order selected should keep until I change it, no
  // matter if the app was restarted or updated." Kept on this device (as Hide deleted), read back when the page loads.
  var SORT_KEY = 'mkn_manage_sort';
  var SORT_KEYS = ['name', 'copy', 'owner', 'members', 'recipes', 'setup', 'month', 'cap', 'links', 'referred', 'seen'];
  function sortSaved() {
    try { var p = String(localStorage.getItem(SORT_KEY) || '').split(':'); if (SORT_KEYS.indexOf(p[0]) !== -1) return { sort: p[0], dir: +p[1] < 0 ? -1 : 1 }; }
    catch (e) {}
    return null;
  }
  function sortKeep() { try { localStorage.setItem(SORT_KEY, S.sort + ':' + S.dir); } catch (e) {} }
  (function () { var k = sortSaved(); if (k) { S.sort = k.sort; S.dir = k.dir; } })();
  // v39.88 — Tony: "On mobile, the presented values will depend on the sorting selected from the drop-down menu, with
  // only the relevant information displayed, apart for a short list of fields which should be presented for all sorting
  // options selected (Household & Owner). i.e for "AI spent this month", it will show Household, Owner, AI this month &
  // cap. "Last active" will show Household, Owner, Last active & Recipes. etc." — the two columns beside those two.
  var PHONE_COLS = { month: ['month', 'cap'], seen: ['seen', 'recipes'], name: ['members', 'seen'], owner: ['members', 'seen'],
                     members: ['members', 'recipes'], recipes: ['recipes', 'seen'], copy: ['copy', 'seen'], cap: ['cap', 'month'],
                     links: ['links', 'members'], referred: ['referred', 'seen'], setup: ['setup', 'recipes'] };   // v40.73
  var PHONE_MQ = '(max-width:700px)';
  function phoneNow() { try { return !!(window.matchMedia && window.matchMedia(PHONE_MQ).matches); } catch (e) { return false; } }
  // A phone turned on its side (or a window made narrower) draws the lines again with its own columns.
  try {
    var _mq = window.matchMedia && window.matchMedia(PHONE_MQ), _mqDo = function () { if (document.getElementById('manageOverlay') && S.tab === 'households' && !S.loading) render(); };
    if (_mq) { if (_mq.addEventListener) _mq.addEventListener('change', _mqDo); else if (_mq.addListener) _mq.addListener(_mqDo); }
  } catch (e) {}
  function esc(v) { return escH(String(v == null ? '' : v)); }
  function money(v) { return '$' + (Number(v) || 0).toFixed(2); }
  // v67 — a copy may have its own allowance (the family's: $10, no first-month extra).
  function ownCap(project) { var b = S.meter && S.meter.defaults && S.meter.defaults.byProject; return b && typeof b[project] === 'number' ? b[project] : null; }
  function defCap(project) { var o = ownCap(project); return o != null ? o : S.meter.defaults.cap; }
  function famCap() { return ownCap(Object.keys(COPY_NAME).filter(function (k) { return COPY_NAME[k] === 'family'; })[0]); }
  function capWords(project) { var o = ownCap(project); return o != null ? '$' + o + '/month per household' : '$' + S.meter.defaults.cap + '/month ($' + S.meter.defaults.firstMonth + ' the first)'; }
  function ago(t) {
    if (!t) return '—';
    var d = (Date.now() - t) / 864e5;
    return d < 1 ? 'today' : d < 2 ? 'yesterday' : Math.floor(d) + ' days ago';
  }
  function roleRank(r) { var o = { owner: 0, admin: 1, editor: 2, viewer: 3 }; return Object.prototype.hasOwnProperty.call(o, r) ? o[r] : 4; }
  function mon(m) { var p = String(m).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, 1)).toLocaleDateString(undefined, { month: 'short' }); }

  // v37.78 — Tony: the beta's Households "should only include its own
  // details". Every copy's households are listed in the FAMILY app only.
  function allCopiesHere() {
    if (window._allCopiesOverride !== undefined) return !!window._allCopiesOverride;   // the tests
    // v38.22 — and in the community copy, where the family (and its owner) is moving.
    var e = String((window.APP_CONFIG && APP_CONFIG.environment) || 'live');
    return e === 'live' || e === 'beta';
  }
  async function meterList() {
    if (!window._fbUser) throw new Error('Sign in first.');
    var t = await _fbUser.getIdToken();
    var r = await fetch(WORKER_ENDPOINT, { method: 'POST', headers: workerHeaders(),
      body: workerBody({ action: 'meter-admin', op: 'list', all: allCopiesHere(), idToken: t }), signal: AbortSignal.timeout(15000) });
    var d = {}; try { d = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error((d && d.error) || ('the server answered ' + r.status));
    return d;
  }
  async function meterSet(op, hid, extra) {
    for (var attempt = 0; ; attempt++) {
      var t = await _fbUser.getIdToken();
      var r = await fetch(WORKER_ENDPOINT, { method: 'POST', headers: workerHeaders(),
        body: workerBody(Object.assign({ action: 'meter-admin', op: op, hid: hid, idToken: t }, extra || {})), signal: AbortSignal.timeout(15000) });
      var d = {}; try { d = await r.json(); } catch (e) {}
      // v38.23 — what cannot be undone needs a fresh sign-in (Worker v73): once, then the same again.
      if (r.status === 401 && d && d.reauth && attempt === 0 && typeof ownerFresh === 'function') {
        if (await ownerFresh()) continue;
        throw new Error('it was not confirmed, so nothing was changed');
      }
      if (!r.ok) throw new Error(String((d && d.error) || ('the server answered ' + r.status)).replace(/^(METER|REAUTH): /, ''));
      return d;
    }
  }
  // v38.23 — the database asks for the same before a change that cannot be undone.
  async function fresh(why) { return typeof ownerFresh !== 'function' || await ownerFresh(why); }

  // Everything about every household, gathered in five reads.
  // v37.60 — the database and the server are read independently: either can
  // fail (rules not yet published, the server's database not set up) without
  // hiding what the other knows, and the page SAYS which one failed — Tony saw
  // an empty table after an error box he had closed.
  async function load() {
    var rows = {}, byCode = {};
    S.loadError = '';
    try { await loadHouseholds(rows, byCode); }
    catch (e) { S.loadError = String((e && e.message) || e); }
    S.meter = null; S.meterError = '';
    try { S.meter = await meterList(); } catch (e) { S.meterError = e.message; }
    await learnOwnerWhy();   // v39.21
    // v37.96 — whether newcomers may start a household in THIS copy.
    try { S.founding = typeof hhFoundingOpen === 'function' ? await hhFoundingOpen(true) : null; } catch (e) { S.founding = null; }
    var spend = {}, here = thisProject();
    if (S.meter) (S.meter.households || []).forEach(function (h) {
      // v37.71 — another copy's household: listed from what it reported to the
      // server (Worker v62). One that never reported is not listed: it may be
      // long deleted, and its spending alone says nothing about it.
      if (h.project && h.project !== here) { if (h.report && allCopiesHere()) remoteRow(rows, h); return; }
      spend[h.hid] = h;
      // v37.72 — deleted, and kept on the list, marked (Tony: "do not remove
      // these entries"): what the server noted when it went.
      if (h.report && h.report.deletedAt && !S.loadError && !rows[h.hid]) { remoteRow(rows, h, true); return; }
      // known to the server but not readable here (the database refused): still
      // listed, from what the server noted. Otherwise the database is the list —
      // a deleted household keeps its spending history on the server, unlisted.
      if (S.loadError && !rows[h.hid]) rows[h.hid] = { key: h.hid, hid: h.hid, name: h.name || '', code: h.code || '', ownerUid: '', createdAt: h.created_at || 0,
        referredBy: '', members: [], links: [], asking: [], asked: [], referred: 0, lastSeen: 0 };
    });
    finish(rows, spend);
  }
  async function loadHouseholds(rows, byCode) {
    var db = window._fbDb;
    var hs = await db.collection('households').get();
    hs.forEach(function (d) {
      var h = d.data() || {};
      rows[d.id] = { key: d.id, hid: d.id, name: h.name || '', code: h.code || '', ownerUid: h.ownerUid || '', createdAt: h.createdAt || 0,
                     referredBy: h.referredBy || '', members: [], links: [], asking: [], asked: [], referred: 0, lastSeen: 0,
                     features: (h.features && typeof h.features === 'object') ? h.features : {} };   // v38.22
      if (h.code) byCode[h.code] = d.id;
    });
    (await db.collectionGroup('members').get()).forEach(function (d) {
      var hid = d.ref.parent.parent.id, m = d.data() || {};
      if (!rows[hid]) return;
      rows[hid].members.push({ uid: m.uid, email: m.email || '', name: m.name || '', role: m.role || '', lastSeen: m.lastSeen || 0, joinedAt: m.joinedAt || 0,
                               termsAt: m.termsAt || 0, termsVersion: m.termsVersion || '' });   // v37.83
      if (m.lastSeen > rows[hid].lastSeen) rows[hid].lastSeen = m.lastSeen;
    });
    try {
      (await db.collectionGroup('links').get()).forEach(function (d) {
        var hid = d.ref.parent.parent.id, l = d.data() || {};
        if (rows[hid]) rows[hid].links.push({ hid: d.id, name: l.name || '', code: l.code || '' });
      });
    } catch (e) {}
    try {
      (await db.collection('linkRequests').get()).forEach(function (d) {
        var q = d.data() || {};
        if (q.to && rows[q.to] && !q.declined) rows[q.to].asked.push({ from: q.fromName || q.fromCode || q.from, code: q.fromCode || '' });
        if (q.from && rows[q.from]) rows[q.from].asking.push({ to: q.toLabel || q.email || q.to });
      });
    } catch (e) {}
    Object.keys(rows).forEach(function (hid) {
      var by = rows[hid].referredBy && byCode[rows[hid].referredBy];
      if (by && rows[by]) rows[by].referred++;
    });
  }
  function thisProject() { return String((window.APP_CONFIG && APP_CONFIG.firebase && APP_CONFIG.firebase.projectId) || ''); }
  function copyOf(project) { return COPY_NAME[project] || project || ''; }
  // The copy's own page (deleting a household happens there, in its database).
  function copyUrl(project) {
    var c = copyOf(project), A = window.APP_CONFIG || {};
    var u = c === 'family' ? A.liveSiteUrl : c === 'test' ? (A.testCopy && A.testCopy.siteUrl) : c === 'beta' ? (A.betaCopy && A.betaCopy.siteUrl) : '';
    return u ? u + '?manage' : '';
  }
  function remoteRow(rows, h, here) {
    var p = h.report || {}, key = here ? h.hid : h.project + ':' + h.hid;
    var r = { key: key, hid: h.hid, project: here ? thisProject() : h.project, remote: !here,
              deleted: p.deletedAt ? { at: p.deletedAt, by: p.deletedBy || '', how: p.deletedHow || '' } : null, left: (p.left || []).slice(), name: h.name || p.name || '', code: h.code || p.code || '', ownerUid: '',
              anonymised: !!p.anonymisedAt,   // v38.29 (Worker v75): six months after a deletion only dates and counts are left
              createdAt: h.created_at || p.createdAt || 0, referredBy: p.referredBy || '', members: (p.members || []).slice(), links: (p.links || []).slice(),
              asking: [], asked: [], referred: 0, lastSeen: 0, reportAt: h.reportAt || 0, meter: h };
    r.members.forEach(function (m) { if (m.lastSeen > r.lastSeen) r.lastSeen = m.lastSeen; });
    rows[key] = r;
  }
  function finish(rows, spend) {
    // Referrals within each other copy, from the identifiers its households came through.
    var byCode = {};
    Object.keys(rows).forEach(function (k) { var r = rows[k]; if (r.remote && r.code) byCode[r.project + '/' + r.code] = r; });
    Object.keys(rows).forEach(function (k) { var r = rows[k], by = r.remote && r.referredBy && byCode[r.project + '/' + r.referredBy]; if (by) by.referred++; });
    S.rows = Object.keys(rows).map(function (key) {
      var r = rows[key], m = (r.remote || r.deleted) ? r.meter : (spend[r.hid] || null);
      if (!r.left) r.left = (m && m.report && m.report.left) || [];
      r.copy = copyOf(r.project || thisProject()) || 'this copy';
      r.capped = r.remote ? !!(m && m.capped) : !!(S.meter && S.meter.capped);
      var owner = r.members.filter(function (x) { return x.role === 'owner'; })[0];
      r.owner = owner ? owner.email : '';
      r.months = m ? m.months : [];
      r.month = r.months.length ? r.months[0].usd : 0;
      r.cap = m ? m.capNow : (r.capped ? defCap(r.project || thisProject()) : null);
      r.capSet = m && typeof m.cap === 'number';
      r.note = (m && m.note) || '';
      r.usage = (m && m.usage) || null;           // v38.15 — { 'YYYY-MM': { feature: times } } (Worker v69)
      r.recipesN = (m && m.report && m.report.recipes) || 0;   // v38.30 — how many recipes (Worker v76)
      if (!r.reportAt && m && m.reportAt) r.reportAt = m.reportAt;   // v39.17 — when that was counted (this copy's rows too)
      if (m && m.last_seen > r.lastSeen) r.lastSeen = m.last_seen;
      return r;
    });
    // v38.31 — move day: the family's households were copied, with the same ids, into the
    // community copy; the originals stay in the family database until it is cleared. One that
    // has its twin in the community copy is that old copy, not a second household.
    var moved = {};
    S.rows.forEach(function (r) { if (r.copy === 'beta') moved[r.hid] = 1; });
    S.rows.forEach(function (r) { r.movedOld = r.copy === 'family' && !!moved[r.hid]; });
  }

  // v37.64 — notes from the floating 💬 button (feedback/<id>), newest first.
  // v37.68 — the one inbox (the Worker, every copy) and anything kept in this
  // copy's own database before it (v37.64–67), together, newest first.
  var COPY_NAME = { 'recipes-f379d': 'family', 'tonys-recipes-test': 'test', 'my-kitchen-notes-beta': 'beta' };
  // v38.04 — only the newest read counts: one still under way when the window closes, or
  // overtaken by a newer one, is dropped (CI: a late read from an earlier window replaced
  // the notes the Feedback tab was showing).
  var _notesGen = 0;
  async function loadNotes() {
    var gen = ++_notesGen;
    var out = [], errs = [], replies = {};
    try {
      var t = await window._fbUser.getIdToken();
      var r = await fetch(WORKER_ENDPOINT, { method: 'POST', headers: workerHeaders(),
        body: workerBody({ action: 'meter-admin', op: 'notes', idToken: t }), signal: AbortSignal.timeout(20000) });
      var d = {}; try { d = await r.json(); } catch (e) {}
      if (!r.ok) throw new Error((d && d.error) || ('the server answered ' + r.status));
      (d.notes || []).forEach(function (n) { out.push(Object.assign({}, n, { key: 's' + n.id, src: 'server', copy: COPY_NAME[n.project] || n.env || n.project })); });
      // v38.00 — the answers sent to them in the writers' apps (Worker v68).
      (d.replies || []).forEach(function (x) { (replies[x.note_id] = replies[x.note_id] || []).push(x); });
    } catch (e) { if (!/not set up|METER_DB|Unknown|no messages/i.test(e.message)) errs.push('the server: ' + e.message); }
    try {
      (await window._fbDb.collection('feedback').orderBy('at', 'desc').limit(300).get()).forEach(function (doc) {
        var n = doc.data() || {}; out.push(Object.assign({ id: doc.id }, n, { key: 'd' + doc.id, src: 'db', copy: n.env === 'live' ? 'family' : (n.env || '') }));
      });
    } catch (e) { if (!/permission/i.test(e.message) || !out.length) errs.push('this copy\u2019s database: ' + e.message); }
    if (gen !== _notesGen) return false;
    out.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    S.notes = out; S.replies = replies; S.notesError = (!out.length && errs.length) ? errs.join('; ') : ''; S.notesPartial = errs.length > 0;
    if (S.notesError) await learnOwnerWhy();   // v39.21
    return true;
  }
  // v38.16 — the notes ticked, in the order shown (newest first), and all of each as text.
  function pickedNotes() { return (S.notes || []).filter(function (n) { return S.picked[n.key]; }); }
  // v39.61 — the invitation requests have their own tab: 💬 Feedback is the testers' notes only.
  function fbNotes() { return (S.notes || []).filter(function (n) { return !isInviteAsk(n); }); }
  function shownNotes() { return fbNotes().filter(function (n) { return S.noteFilter === 'all' || n.status !== 'done'; }); }
  function when(t) { var d = new Date(t || 0); return d.toLocaleString() + ' (UTC ' + d.toISOString().slice(0, 16).replace('T', ' ') + ')'; }
  function reportText(n, i, total) {
    var L = [];
    L.push('=== Report ' + (i + 1) + ' of ' + total + ' — ' + (n.src === 'server' ? 'note #' + n.id : 'kept in this copy’s database') + ' (' + (n.copy || n.env || '?') + ') ===');
    L.push('From: ' + (n.email || n.uid || 'unknown') + (n.name ? ' (' + n.name + ')' : '') + (n.household ? ' · Household: ' + n.household : '') + (n.hid ? ' [' + n.hid + ']' : ''));
    L.push('When: ' + when(n.at) + ' · App ' + (n.version || '?') + ' · Copy: ' + (n.copy || n.env || '?') + ' · Language: ' + (n.lang || '?') + ' · Status: ' + (n.status || '?'));
    if (n.where) L.push('Where in the app: ' + n.where);
    L.push('Device: ' + (n.device || '?'));
    if (n.shot) L.push('Screenshot: yes — attached to the note in the app (pictures are not copied as text)');
    L.push('--- Note ---', String(n.text || '').trim() || '(empty)');
    var reps = n.src === 'server' ? (S.replies[n.id] || []) : [];
    if (reps.length) {
      L.push('--- Answers sent to their app ---');
      reps.forEach(function (x) { L.push('[' + when(x.at) + '] ' + String(x.text || '').trim() + (x.read_at ? '  (read ' + when(x.read_at) + ')' : '  (not read yet)')); });
    }
    L.push(n.log ? '--- What the app was doing (log, ' + Math.round(n.log.length / 1024) + ' KB) ---\n' + String(n.log).trim() : '--- No log was sent with this note ---');
    return L.join('\n');
  }
  function reportsText(list) {
    return 'Notes about My Kitchen Notes — ' + list.length + ' report' + (list.length === 1 ? '' : 's') + ', copied ' + when(Date.now()) + '\n\n'
      + list.map(function (n, i) { return reportText(n, i, list.length); }).join('\n\n');
  }
  function noteBy(key) { return (S.notes || []).filter(function (n) { return n.key === key; })[0]; }
  function newCount() { return fbNotes().filter(function (n) { return n.status === 'new'; }).length; }
  // v37.68 — the ⚙️ dot follows what is marked here.
  // v37.94 — what is counted here is a real count: kept on the device too (feedbackKnown).
  // v39.62 — the reports' dot counts the reports (where the inbox is read); the invitation requests have their own red
  // dot on the same path, in every copy (Tony: "a red dot indicator when a new request is awaiting, as for reports")
  function syncDot() {
    if (!S.notes || S.notesError || S.notesPartial) return;
    if (typeof feedbackInboxHere !== 'function' || feedbackInboxHere()) { if (typeof feedbackKnown === 'function') feedbackKnown(newCount()); else if (typeof feedbackDot === 'function') feedbackDot(newCount()); }
    if (typeof inviteAsksKnown === 'function') inviteAsksKnown(invNew());
  }
  // v39.21 — what to do about a refusal: this device's sign-in when that is the reason (ownerSignInWhy), else the rules
  function refusedHint(err, rules) {
    err = String(err || '');
    if (S.ownerWhy && /permission|authenticator|with Google/i.test(err)) return ' \u2014 ' + S.ownerWhy;
    return /permission/i.test(err) ? rules : '';
  }
  async function learnOwnerWhy() {
    var errs = [S.loadError, S.meterError, S.notesError].join(' ');
    S.ownerWhy = /permission|authenticator|with Google/i.test(errs) && typeof ownerSignInWhy === 'function' ? await ownerSignInWhy().catch(function () { return ''; }) : '';
  }
  function notesHtml() {
    if (S.notesError) return '<div class="mg-note">The notes could not be read: ' + esc(S.notesError)
      + esc(refusedHint(S.notesError, ' \u2014 this copy\u2019s database rules need publishing (⚙️ → 🏠 My household → 👥 Family Access → Show rules).')) + '</div>';
    if (!S.notes) return '<div class="mg-empty">⏳ Reading the notes…</div>';
    var list = shownNotes();
    // v38.16 — Tony: "select several feedback reports and in one click on a "Copy Reports" button,
    // will copy all relevant information, so I could paste it here … in one go".
    var nPicked = pickedNotes().length;
    var filt = '<div class="mg-tools" style="margin-bottom:10px;">'
      + '<button type="button" class="mg-btn' + (S.noteFilter === 'open' ? ' mg-primary' : '') + '" onclick="mknManage.noteFilter(\'open\')">Not done yet</button>'
      + '<button type="button" class="mg-btn' + (S.noteFilter === 'all' ? ' mg-primary' : '') + '" onclick="mknManage.noteFilter(\'all\')">All (' + fbNotes().length + ')</button>'
      + (list.length ? '<span class="mg-sep"></span>'
        + '<button type="button" class="mg-btn" id="mgPickAll" onclick="mknManage.pickAll(true)">☑ Select all shown</button>'
        + (nPicked ? '<button type="button" class="mg-btn" id="mgPickNone" onclick="mknManage.pickAll(false)">☐ Clear</button>' : '')
        + '<button type="button" class="mg-btn mg-primary" id="mgCopyReports"' + (nPicked ? '' : ' disabled title="Tick the notes to copy first"')
        + ' onclick="mknManage.copyReports()">📋 Copy reports' + (nPicked ? ' (' + nPicked + ')' : '') + '</button>'
        // v38.88 — Tony: "After selecting, there should appear a "Delete selected" button, to remove all the selected items."
        // v38.89 — Tony: "Add a "Seen" and "Done" for selected notes too"
        + (nPicked ? '<button type="button" class="mg-btn" id="mgSeenPicked"' + (S.deleting ? ' disabled' : '') + ' onclick="mknManage.markPicked(\'seen\')">👀 Seen (' + nPicked + ')</button>'
          + '<button type="button" class="mg-btn" id="mgDonePicked"' + (S.deleting ? ' disabled' : '') + ' onclick="mknManage.markPicked(\'done\')">✅ Done (' + nPicked + ')</button>'
          + '<button type="button" class="mg-btn mg-danger" id="mgDelPicked"' + (S.deleting ? ' disabled' : '') + ' onclick="mknManage.delPicked()">🗑 Delete selected (' + nPicked + ')</button>' : '') : '')
      + '</div>';
    if (!list.length) return filt + '<div class="mg-empty">' + (fbNotes().length ? 'Every note is done. 🎉' : 'No notes yet.') + '</div>';
    var tag = { new: '🆕 new', seen: '👀 seen', done: '✅ done' };
    return filt + list.map(function (n) {
      var subj = encodeURIComponent('Your note about My Kitchen Notes');
      var body = encodeURIComponent('\n\n\u2014 you wrote (' + new Date(n.at || 0).toLocaleString() + '):\n' + (n.text || ''));
      // v37.95 — the key carries a document's id (anyone signed in may choose one): as an
      // attribute it is escA'd, as a handler's argument a JS string (jsA).
      var k = escA(n.key), kj = jsA(n.key);
      return '<div class="mg-card' + (n.status === 'new' ? ' mg-new' : '') + (S.picked[n.key] ? ' mg-picked' : '') + '" id="mgNote-' + k + '">'
        + '<label class="mg-pick"><input type="checkbox"' + (S.picked[n.key] ? ' checked' : '') + ' onchange="mknManage.pick(' + kj + ', this.checked)"'
        + ' aria-label="Select this note (📋 Copy reports, 🗑 Delete selected)"> Select</label>'
        + '<div class="mg-ptop"><div><b class="mg-email">' + esc(n.email || n.uid) + '</b> <span class="mg-muted">' + esc(n.household || '') + '</span>'
        + (n.copy ? ' <span class="mg-copy">' + esc(n.copy) + '</span>' : '')
        + '<div class="mg-muted">' + new Date(n.at || 0).toLocaleString() + ' · ' + esc(n.version || '') + ' · ' + esc(n.env || '') + ' · ' + esc(n.lang || '') + '</div></div>'
        + '<span class="mg-muted">' + (tag[n.status] || esc(n.status)) + '</span></div>'
        + '<div class="mg-text" dir="auto">' + esc(n.text || '') + '</div>'
        + (n.shot ? '<img class="mg-shot" src="' + escA(n.shot) + '" alt="The tester\u2019s screenshot" onclick="this.classList.toggle(\'mg-big\')">' : '')
        + (n.log ? '<details><summary class="mg-muted">What the app was doing (' + Math.round(n.log.length / 1024) + ' KB)</summary>'
            + '<pre class="mg-log">' + esc(n.log) + '</pre><button type="button" class="mg-btn" onclick="mknManage.copyLog(' + kj + ')">📋 Copy the log</button></details>' : '')
        + '<div class="mg-device mg-muted">' + esc(n.device || '') + '</div>'
        + repliesHtml(n)
        + '<div class="mg-tools" style="margin-top:8px;">'
        // v37.94 — Tony: Reply by e-mail did nothing (the browser hands mailto: to the
        // computer, and his has no e-mail app set for it). Gmail opens in a new tab, filled in;
        // the e-mail app stays beside it for computers where it is set up.
        + (n.email ? '<a class="mg-btn" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(n.email) + '&su=' + subj + '&body=' + body + '">✉️ Reply in Gmail</a>'
            + '<a class="mg-btn" href="mailto:' + escA(n.email) + '?subject=' + subj + '&body=' + body + '" title="Opens the e-mail app this computer is set to use">📨 E-mail app</a>' : '')
        // v38.00 — Tony: "Reply in App … received exactly as a join request, with the red dot and all."
        + (canReplyInApp(n) && S.replying !== n.key ? '<button type="button" class="mg-btn" onclick="mknManage.replyOpen(' + kj + ')" title="Your answer comes up in their app, like a link request, with a red dot until they read it">📲 Reply in app</button>' : '')
        // v39.11 — Tony: a request for an invitation gets a button that opens ✉️ Invite testers with the address in To
        + (isInviteAsk(n) ? '<button type="button" class="mg-btn" onclick="mknManage.inviteFor(' + kj + ')" title="Opens ✉️ Invite testers with this address filled in — in the copy the request came from">✉️ Send invitation</button>' : '')
        + (n.status !== 'seen' ? '<button type="button" class="mg-btn" onclick="mknManage.mark(' + kj + ',\'seen\')">👀 Seen</button>' : '')
        + (n.status !== 'done' ? '<button type="button" class="mg-btn" onclick="mknManage.mark(' + kj + ',\'done\')">✅ Done</button>' : '')
        + '<button type="button" class="mg-btn mg-danger" onclick="mknManage.delNote(' + kj + ')">🗑</button></div>'
        + (S.replying === n.key ? replyBoxHtml(n, kj) : '') + '</div>';
    }).join('');
  }
  // v38.00 — a note from the inbox, with its writer known, can be answered in their app.
  function canReplyInApp(n) { return n.src === 'server' && !!n.uid && !!n.project; }
  // v39.11 — a request for an invitation (Worker v97 invite-ask: no account, the address, a fixed opening); v39.61 — and a
  // tester's for someone else (Worker v103 invite-for: the opening "… for someone else — asked by …", the asker's uid).
  function isInviteAsk(n) { return n.src === 'server' && !!n.email && /^\u2709\uFE0F Asks for an invitation/.test(String(n.text || '')); }
  // v39.61 — 📊 Households → ✉️ Beta invitation requests (Tony, 10 Nov 2026: "This email will reach me (perhaps as a new
  // tab in the Households page, called Beta invitation requests) and I will decide whether I would like to send them an
  // invite (each such line will have an "Invite" button next to it, sending the invitation to the new address)"; his
  // answers: Invite opens the invitation filled in; the sent-recipe link's requests here too). Every copy's where the
  // inbox is read (the family's and the community copy), this copy's own elsewhere (the test copy: to try it there).
  function inboxHere() { return typeof feedbackInboxHere !== 'function' || feedbackInboxHere(); }
  function invAsks() { return (S.notes || []).filter(function (n) { return isInviteAsk(n) && (inboxHere() || n.project === thisProject()); }); }
  function invNew() { return invAsks().filter(function (n) { return n.status === 'new'; }).length; }
  function invLang(n) { return /^he/i.test(String(n.lang || '')) ? 'he' : 'en'; }
  function invWho(n) {
    var t = String(n.text || ''), m = /^\u2709\uFE0F Asks for an invitation for someone else \u2014 asked by ([^\n]*?)\.(?:\n|$)/.exec(t);
    if (m) return { tester: true, by: m[1], note: t.split('\n').slice(1).join('\n').replace(/^\u201c/, '').replace(/\u201d$/, '').trim() };
    var g = /they opened a recipe sent by (.*?)\.$/.exec(t);
    return { tester: false, from: g ? g[1] : '', note: '' };
  }
  // v40.94 — Tony, 22 Dec 2026: "send invitations to all of them in one click". The ones that can be chosen: waiting, and
  // this copy's (another copy's invitation belongs in that copy's database — its own page sends it).
  function invPickable(n) { return n.status !== 'done' && (!n.project || n.project === thisProject()); }
  // v40.95 — a request the server invited by itself (Worker v118: its log says "🤖 Invited automatically <when> (<language>)")
  function invAuto(n) { var m = /^\u{1F916} Invited automatically (\S+)/u.exec(String(n.log || '')); return m ? (Date.parse(m[1]) || n.at || 1) : 0; }
  function invIsInvited(n) { return !!(S.invited[n.email] || invAuto(n)); }
  function invPickedList() { return invAsks().filter(function (n) { return S.invPicked[n.key] && invPickable(n); }); }
  // v40.94 — Tony: "I would also like to know which accounts were added": the kitchen the address is in now, if any —
  // from the households this page reads (their members' addresses), in any copy it lists.
  function invJoined(email) {
    var e = String(email || '').toLowerCase(), hit = null;
    (S.rows || []).forEach(function (r) {
      (r.members || []).forEach(function (m) {
        if (!hit && String(m.email || '').toLowerCase() === e) hit = { name: r.name || '', copy: r.copy || '', role: m.role || '', at: m.joinedAt || r.createdAt || 0, deleted: !!r.deleted };
      });
    });
    return hit;
  }
  function invPickBar(pickable) {
    var n = invPickedList().length, all = pickable.length && pickable.every(function (x) { return S.invPicked[x.key]; });
    return '<div class="mg-tools mg-inv-bar" style="margin:0 0 10px;align-items:center;flex-wrap:wrap;">'
      + '<label class="mg-muted" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="mgInvAll"' + (all ? ' checked' : '')
      + (S.invSending ? ' disabled' : '') + ' onchange="mknManage.invPickAll(this.checked)"> Choose all (' + pickable.length + ')</label>'
      + '<button type="button" class="mg-btn mg-primary" id="mgInvSend" onclick="mknManage.invSendChosen()"' + (n && !S.invSending ? '' : ' disabled')
      + ' title="Sends each chosen request its own invitation, in the language it asked for — no window, no question">✉️ Invite the chosen' + (n ? ' (' + n + ')' : '') + '</button>'
      + '<span id="mgInvSay" class="mg-muted" role="status" style="flex-basis:100%;">' + (S.invSay || '') + '</span></div>';
  }
  // Who of them was invited before (this copy's testerInvites: the address's fingerprint, never the address).
  async function loadInvited() {
    var db = (typeof hhDb === 'function' && hhDb()) || window._fbDb, mine = invAsks().filter(function (n) { return n.project === thisProject(); });
    if (!db || !mine.length || typeof inviteFingerprint !== 'function') return false;
    var ids = {};
    try { (await db.collection('testerInvites').get()).forEach(function (d) { ids[d.id] = 1; }); } catch (e) { return false; }
    for (var i = 0; i < mine.length; i++) { try { if (ids[await inviteFingerprint(mine[i].email)]) S.invited[mine[i].email] = true; } catch (e) {} }
    return true;
  }
  function invitesHtml() {
    if (S.notesError) return '<div class="mg-note">The requests could not be read: ' + esc(S.notesError) + '</div>';
    if (!S.notes) return '<div class="mg-empty">⏳ Reading the requests…</div>';
    var all = invAsks(), list = all.filter(function (n) { return S.invFilter === 'all' || n.status !== 'done'; });
    var filt = '<div class="mg-tools" style="margin-bottom:10px;">'
      + '<button type="button" class="mg-btn' + (S.invFilter === 'open' ? ' mg-primary' : '') + '" onclick="mknManage.invFilter(\'open\')">Waiting</button>'
      + '<button type="button" class="mg-btn' + (S.invFilter === 'all' ? ' mg-primary' : '') + '" onclick="mknManage.invFilter(\'all\')">All (' + all.length + ')</button></div>';
    var intro = '<div class="mg-muted" style="margin:0 0 10px;line-height:1.5;">Testers ask here for an invitation for someone else (the share button, while the beta is by invitation only), and people who opened a sent recipe ask for themselves. '
      + '✉️ Invite opens the invitation with the address and the language filled in: you see it and press Send, and the request is marked done. '
      + 'Or tick several and press ✉️ Invite the chosen: each gets its invitation in its own language at once.</div>';
    // v40.94 — who of them has a kitchen now
    var invitedN = all.filter(invIsInvited).length, joinedN = all.filter(function (n) { return invJoined(n.email); }).length;
    // v40.95 — whether the server invites them by itself
    if (S.autoInv) intro += '<div class="mg-muted" style="margin:0 0 10px;">' + (S.autoInv.on
      ? '🤖 Automatic invitations are on: each request is invited as it lands, and marked so here'
      : '🤖 Automatic invitations are off: each request waits for you here') + ' (⚙️ → 👑 App owner → 🤖 Automatic invitations).</div>';
    if (all.length && S.rows) intro += '<div class="mg-muted" style="margin:0 0 10px;">✅ Invited: ' + invitedN + ' of ' + all.length + ' · 🏠 With a kitchen now: ' + joinedN + '</div>';
    if (!list.length) return filt + intro + '<div class="mg-empty">' + (all.length ? 'No request is waiting. 🎉' : 'No requests yet.') + '</div>';
    var pickable = list.filter(invPickable);
    var tag = { new: '🆕 new', seen: '👀 seen', done: '✅ done' };
    return filt + intro + (pickable.length ? invPickBar(pickable) : '') + list.map(function (n) {
      var w = invWho(n), k = escA(n.key), kj = jsA(n.key), lang = invLang(n), joined = invJoined(n.email);
      var asked = w.tester ? 'Asked by ' + esc(w.by) : 'Asked for themselves' + (w.from ? ', after opening a recipe sent by ' + esc(w.from) : '');
      return '<div class="mg-card mg-inv' + (n.status === 'new' ? ' mg-new' : '') + '" id="mgInv-' + k + '">'
        + '<div class="mg-ptop"><div>' + (invPickable(n) ? '<input type="checkbox" class="mg-inv-pick" style="margin-inline-end:8px;vertical-align:middle;"' + (S.invPicked[n.key] ? ' checked' : '')
          + (S.invSending ? ' disabled' : '') + ' onchange="mknManage.invPick(' + kj + ', this.checked)" aria-label="Choose this request">' : '')
        + '<b class="mg-email" dir="ltr">' + esc(n.email) + '</b>' + (n.name ? ' <span dir="auto">' + esc(n.name) + '</span>' : '')
        + (n.copy ? ' <span class="mg-copy">' + esc(n.copy) + '</span>' : '')
        + '<div class="mg-muted">' + new Date(n.at || 0).toLocaleString() + ' · ' + (lang === 'he' ? 'the invitation in Hebrew' : 'the invitation in English') + '</div></div>'
        + '<span class="mg-muted">' + (invAuto(n) ? '🤖 invited automatically' : S.invited[n.email] ? '✅ invited' : (tag[n.status] || esc(n.status))) + '</span></div>'
        + '<div class="mg-text" dir="auto">' + asked + '</div>'
        + (w.note ? '<div class="mg-text" dir="auto">\u201c' + esc(w.note) + '\u201d</div>' : '')
        + (invAuto(n) ? '<div class="mg-muted" style="margin-top:4px;">🤖 Invited automatically as the request landed · ' + new Date(invAuto(n)).toLocaleString() + '</div>'
          : S.invited[n.email] ? '<div class="mg-muted" style="margin-top:4px;">This address was invited before (from this copy).</div>' : '')
        + (joined ? '<div class="mg-muted" style="margin-top:4px;">🏠 With a kitchen now: <span dir="auto">' + esc(joined.name || '(no name)') + '</span>'
          + (joined.copy ? ' (' + esc(joined.copy) + ')' : '') + (joined.role === 'owner' ? ', its owner' : joined.role ? ', a member' : '')
          + (joined.at ? ' · since ' + new Date(joined.at).toLocaleDateString() : '') + (joined.deleted ? ' · deleted since' : '') + '</div>'
          : (invIsInvited(n) && S.rows ? '<div class="mg-muted" style="margin-top:4px;">No kitchen yet.</div>' : ''))
        + '<div class="mg-tools" style="margin-top:8px;">'
        + '<button type="button" class="mg-btn mg-primary" onclick="mknManage.inviteFor(' + kj + ')" title="Opens ✉️ Invite testers with this address and language filled in — in the copy the request came from">✉️ Invite</button>'
        + (n.status !== 'done' ? '<button type="button" class="mg-btn" onclick="mknManage.mark(' + kj + ',\'done\')" title="No invitation for now: the request moves to All">🙅 Not now</button>'
          : '<button type="button" class="mg-btn" onclick="mknManage.mark(' + kj + ',\'new\')">↩︎ Back to waiting</button>')
        + '<button type="button" class="mg-btn mg-danger" onclick="mknManage.delNote(' + kj + ')" aria-label="Remove this request">🗑</button></div></div>';
    }).join('');
  }
  // The invitation window says which addresses it sent to (testerInvitesAdd): their requests are done.
  window.inviteAsksSent = function (addrs) {
    var set = {}; (addrs || []).forEach(function (a) { set[String(a || '').toLowerCase()] = 1; });
    invAsks().forEach(function (n) {
      if (!set[n.email] || n.project !== thisProject()) return;
      S.invited[n.email] = true;
      if (n.status !== 'done') api.mark(n.key, 'done');
    });
    if (document.getElementById('manageOverlay')) render();
  };
  function repliesHtml(n) {
    var list = n.src === 'server' ? (S.replies[n.id] || []) : [];
    return list.map(function (x) {
      return '<div class="mg-reply"><div class="mg-muted">📲 Your answer in their app · ' + new Date(x.at || 0).toLocaleString() + ' · '
        + (x.read_at ? '<span class="mg-read">✓ read ' + new Date(x.read_at).toLocaleString() + '</span>' : 'not read yet') + '</div>'
        + '<div class="mg-text" dir="auto">' + esc(x.text || '') + '</div></div>';
    }).join('');
  }
  function replyBoxHtml(n, kj) {
    return '<div class="mg-replybox"><div class="mg-muted">Your answer to ' + esc(n.email || 'them') + ' — it comes up in their app (' + esc(n.copy || '') + ') the next time they open it, with a red dot until they read it.</div>'
      + '<textarea id="mgReplyText" rows="4" dir="auto" maxlength="5000" placeholder="Your answer" oninput="mknManage.replyDraft(this.value)">' + esc(S.replyDraft) + '</textarea>'
      + '<div class="mg-tools"><button type="button" class="mg-btn mg-primary" id="mgReplySend"' + (S.replySending ? ' disabled' : '') + ' onclick="mknManage.replySend(' + kj + ')">'
      + (S.replySending ? 'Sending…' : '📲 Send to their app') + '</button>'
      + '<button type="button" class="mg-btn" onclick="mknManage.replyCancel()">Cancel</button></div></div>';
  }

  // ─── v38.15: WHAT THE TESTERS' APPS REPORT (Worker v69) ─────────────────────
  // Errors the apps noted by themselves (the beta and the test copy), and how
  // often each household used each feature — names and numbers only.
  var _errGen = 0;
  async function loadErrors() {
    var gen = ++_errGen, rows = null, err = '';
    try {
      var t = await window._fbUser.getIdToken();
      var r = await fetch(WORKER_ENDPOINT, { method: 'POST', headers: workerHeaders(),
        body: workerBody({ action: 'meter-admin', op: 'errors', idToken: t }), signal: AbortSignal.timeout(20000) });
      var d = {}; try { d = await r.json(); } catch (e) {}
      if (!r.ok || !Array.isArray(d.errors)) throw new Error((d && d.error) || ('the server answered ' + r.status + (r.ok ? ' — it needs Worker v69 or newer' : '')));
      rows = d.errors.map(function (x) { return Object.assign({}, x, { copy: COPY_NAME[x.project] || x.env || x.project }); });
    } catch (e) { err = String((e && e.message) || e); }
    if (gen !== _errGen) return false;
    S.errors = rows; S.errorsError = err;
    return true;
  }
  function errNew() { return (S.errors || []).filter(function (x) { return x.status === 'new'; }).length; }
  function pickedErrors() { return (S.errors || []).filter(function (x) { return S.errPicked[x.id]; }); }   // v38.88
  // v38.88 — several deleted at once: Worker v88 takes up to 100 ids a request (one fresh sign-in, ONE owner alert for
  // the lot — one by one, each was an alert e-mail of its own). An older Worker does not know the op ("which note?"):
  // then one by one, as before.
  // v38.89 — and several marked seen or done (Worker v89: notes-status / errors-status, 99 a request — the status is
  // the 100th value). `extra` goes with every request ({ status }); batches of 99 for both.
  async function deleteBatch(op, oneOp, ids, extra) {
    var gone = [];
    for (var i = 0; i < ids.length; i += 99) {
      var part = ids.slice(i, i + 99);
      try { await meterSet(op, '', Object.assign({ ids: part }, extra || {})); gone = gone.concat(part); }
      catch (e) {
        if (!/which (note|error)\?/.test(String(e && e.message))) throw Object.assign(e, { gone: gone });
        for (var k = 0; k < part.length; k++) {
          try { await meterSet(oneOp, '', Object.assign({ id: part[k] }, extra || {})); gone.push(part[k]); }
          catch (e2) { throw Object.assign(e2, { gone: gone }); }
        }
      }
    }
    return gone;
  }
  function errBy(id) { return (S.errors || []).filter(function (x) { return String(x.id) === String(id); })[0]; }
  function householdName(project, hid) {
    var r = S.rows.filter(function (x) { return x.hid === hid && (x.project || thisProject()) === project; })[0];
    return r ? (r.name || r.code || hid) : (hid || '');
  }
  function errText(x) {   // the words to paste to whoever fixes it
    return '[' + x.copy + ' ' + x.version + '] ' + x.kind + ': ' + x.message + (x.place ? '\n  at ' + x.place : '') + '\n  screen: ' + (x.screen || '—')
      + ' · ' + x.n + ' time' + (x.n === 1 ? '' : 's') + ', ' + new Date(x.first_at || 0).toISOString().slice(0, 16).replace('T', ' ') + ' → '
      + new Date(x.last_at || 0).toISOString().slice(0, 16).replace('T', ' ') + ' UTC · ' + (x.lang || '') + '\n  ' + (x.device || '');
  }
  function errorsHtml() {
    if (S.errorsError) return '<div class="mg-note">The error reports could not be read: ' + esc(S.errorsError) + '</div>';
    if (!S.errors) return '<div class="mg-empty">⏳ Reading the error reports…</div>';
    var list = S.errors.filter(function (x) { return S.errFilter === 'all' || x.status !== 'done'; });
    var nErrPicked = pickedErrors().length;      // v38.88 — ticked, as in 💬 Feedback, to delete several at once
    var tools = '<div class="mg-muted" style="margin-bottom:8px;">Sent by the testers’ apps by themselves (the beta and the test copy): the error’s wording, where, the screen, the version and the device — never a recipe’s contents. The same error is one line with a count.</div>'
      + '<div class="mg-tools" style="margin-bottom:10px;">'
      + '<button type="button" class="mg-btn' + (S.errFilter === 'open' ? ' mg-primary' : '') + '" onclick="mknManage.errFilter(\'open\')">Not done yet</button>'
      + '<button type="button" class="mg-btn' + (S.errFilter === 'all' ? ' mg-primary' : '') + '" onclick="mknManage.errFilter(\'all\')">All (' + S.errors.length + ')</button>'
      + (list.length ? '<button type="button" class="mg-btn" onclick="mknManage.errCopyAll()" title="Copies these reports as text, to paste where they will be fixed">📋 Copy these</button>' : '')
      + '<button type="button" class="mg-btn" onclick="mknManage.errReload()">↻</button>'
      + (list.length ? '<span class="mg-sep"></span>'
        + '<button type="button" class="mg-btn" id="mgErrPickAll" onclick="mknManage.errPickAll(true)">☑ Select all shown</button>'
        + (nErrPicked ? '<button type="button" class="mg-btn" id="mgErrPickNone" onclick="mknManage.errPickAll(false)">☐ Clear</button>'
          + '<button type="button" class="mg-btn" id="mgErrDonePicked"' + (S.deleting ? ' disabled' : '') + ' onclick="mknManage.errMarkPicked(\'done\')">✅ Done (' + nErrPicked + ')</button>'   // v38.89
          + '<button type="button" class="mg-btn mg-danger" id="mgErrDelPicked"' + (S.deleting ? ' disabled' : '') + ' onclick="mknManage.errDelPicked()">🗑 Delete selected (' + nErrPicked + ')</button>' : '') : '')
      + '</div>';
    if (!list.length) return tools + '<div class="mg-empty">' + (S.errors.length ? 'Every error is done. 🎉' : 'No errors reported. 🎉') + '</div>';
    return tools + list.map(function (x) {
      var id = jsA(String(x.id)), on = !!S.errPicked[x.id];
      return '<div class="mg-card' + (x.status === 'new' ? ' mg-new' : '') + (on ? ' mg-picked' : '') + '" id="mgErr-' + escA(String(x.id)) + '">'
        + '<label class="mg-pick"><input type="checkbox"' + (on ? ' checked' : '') + ' onchange="mknManage.errPick(' + id + ', this.checked)"'
        + ' aria-label="Select this error report (🗑 Delete selected)"> Select</label>'
        + '<div class="mg-ptop"><div><b class="mg-email">' + esc(x.email || x.uid || '') + '</b> <span class="mg-muted">' + esc(householdName(x.project, x.hid)) + '</span>'
        + ' <span class="mg-copy">' + esc(x.copy) + '</span>'
        + '<div class="mg-muted">' + esc(x.version) + ' · ' + esc(x.kind) + ' · ' + esc(x.lang || '') + ' · last ' + new Date(x.last_at || 0).toLocaleString()
        + (x.n > 1 ? ' · <b>' + x.n + ' times</b> since ' + new Date(x.first_at || 0).toLocaleDateString() : '') + '</div></div>'
        + '<span class="mg-muted">' + (x.status === 'done' ? '✅ done' : '🆕 new') + '</span></div>'
        + '<pre class="mg-log mg-err">' + esc(x.message) + '</pre>'
        + '<div class="mg-muted">Screen: ' + esc(x.screen || '—') + (x.place ? ' · at ' + esc(x.place) : '') + '</div>'
        + '<div class="mg-device mg-muted">' + esc(x.device || '') + '</div>'
        + '<div class="mg-tools" style="margin-top:8px;">'
        + '<button type="button" class="mg-btn" onclick="mknManage.errCopy(' + id + ')">📋 Copy</button>'
        + (x.status !== 'done' ? '<button type="button" class="mg-btn" onclick="mknManage.errMark(' + id + ',\'done\')">✅ Done</button>'
                               : '<button type="button" class="mg-btn" onclick="mknManage.errMark(' + id + ',\'new\')">↩ Not done</button>')
        + '<button type="button" class="mg-btn mg-danger" onclick="mknManage.errDel(' + id + ')">🗑</button></div></div>';
    }).join('');
  }
  // Each counted feature in words. An unknown one is shown as it is.
  var USE_WORDS = {
    'open': 'Opened the app (days, per device)', 'view': 'Opened a recipe', 'search': 'Searched (times the app was open)',
    'scale': 'Changed the servings', 'units': 'Switched units', 'cooked': 'Marked as cooked', 'timer': 'Started a timer',
    'voice': 'Voice control', 'pantry': 'Opened the pantry', 'suggest': 'Asked for suggestions', 'translate': 'Translated a recipe',
    'print': 'Printed', 'word': 'Exported to Word', 'share': 'Shared a recipe', 'bring': 'Sent to Bring!', 'help': 'Asked the help assistant',
    'photo-search': 'Searched for a photo', 'farm': 'Visits with a farm visitor tapped', 'farm-off': 'Turned the farm off', 'share-app': 'Shared the app',
    'cvd-on': 'Turned on the red–green colours', 'cvd-off': 'Turned off the red–green colours',   // v38.83
    'toast-go': 'Clicked a notice to go where it points',   // v38.86
    'clip-library': 'Opened the clip library',   // v40.97
    'link-request': 'Asked to link with a household', 'recipe-sent': 'Sent a recipe to another kitchen',   // v39.10
    'recipe-mailed': 'E-mailed a recipe (sent by the server)',   // v39.15
    'added.typed': 'typed in', 'added.link': 'from a link', 'added.extension': 'from the browser extension', 'added.shared': 'shared to the app (phone)',
    'added.photo': 'from a photo', 'added.screenshots': 'from screenshots', 'added.text': 'from pasted text', 'added.video-file': 'from a video file',
    'added.whatsapp': 'from WhatsApp', 'added.linked': 'copied from a linked household', 'added.sent': 'sent by another kitchen', 'added.taste': 'tried before registering', 'added.suggestion': 'an AI suggestion',
    'added.translation': 'a translated copy', 'added.video-bookmark': 'a video bookmark', 'added.import': 'imported',
    'from.web': 'a website', 'from.facebook': 'Facebook', 'from.instagram': 'Instagram', 'from.tiktok': 'TikTok', 'from.youtube': 'YouTube',
    // v38.30 — more to learn from
    'session': 'Visits (opened, or back after half an hour)', 'offline': 'Opened without a connection', 'install': 'Installed on a device',
    'time.morning': 'Morning (5–11)', 'time.midday': 'Midday (11–16)', 'time.evening': 'Evening (16–22)', 'time.night': 'Night (22–5)',
    'day.sun': 'Sunday', 'day.mon': 'Monday', 'day.tue': 'Tuesday', 'day.wed': 'Wednesday', 'day.thu': 'Thursday', 'day.fri': 'Friday', 'day.sat': 'Saturday',
    'week.opens-1': 'Once', 'week.opens-2-3': '2–3 times', 'week.opens-4-7': '4–7 times', 'week.opens-8-14': '8–14 times', 'week.opens-15-plus': '15 times or more',
    'signin.google': 'Google', 'signin.password': 'Password', 'signin.email-link': 'E-mail link', 'signin.code': 'Code by e-mail', 'signin.microsoft': 'Microsoft', 'signin.apple': 'Apple',
    'signup.google': 'Google', 'signup.password': 'Password', 'signup.email-link': 'E-mail link', 'signup.code': 'Code by e-mail', 'signup.microsoft': 'Microsoft', 'signup.apple': 'Apple',
    'account.google': 'Google', 'account.password': 'Password', 'account.email-link': 'E-mail link', 'account.code': 'Code by e-mail', 'account.microsoft': 'Microsoft', 'account.apple': 'Apple', 'account.other': 'Other',
    'first.invitation': 'An invitation link', 'first.share-link': 'Someone’s “share the app” link', 'first.extension': 'The browser extension',
    'first.shortcut': 'The iPhone shortcut', 'first.shared': 'Shared to the app (phone)', 'first.direct': 'Typed in, a bookmark or an app link',
    'first.store-chrome': 'Chrome Web Store', 'first.store-firefox': 'Firefox Add-ons', 'first.store-edge': 'Edge Add-ons', 'first.android-app': 'The Android app', 'first.ios-app': 'The iPhone app',
    'first.search': 'A search engine', 'first.social': 'A social site', 'first.e-mail': 'Webmail', 'first.old-address': 'The app’s old address',
    'first.other-site': 'Another website',
    'joined.founded': 'Started their own', 'joined.founded-referred': 'Started their own, through a share link', 'joined.invitation': 'Joined by invitation',
    'joined.kept-place': 'Took up a place kept for them',
    'device.iphone': 'iPhone', 'device.ipad': 'iPad', 'device.android-phone': 'Android phone', 'device.android-tablet': 'Android tablet',
    'device.mac': 'Mac', 'device.windows': 'Windows', 'device.linux': 'Linux', 'device.chromebook': 'Chromebook', 'device.other': 'Other',
    'browser.safari': 'Safari', 'browser.chrome': 'Chrome', 'browser.firefox': 'Firefox', 'browser.edge': 'Edge', 'browser.samsung': 'Samsung Internet',
    'browser.opera': 'Opera', 'browser.other': 'Other', 'installed.yes': 'On the home screen / installed', 'installed.no': 'In a browser tab',
    'theme.light': 'Light', 'theme.dark': 'Dark', 'extension.yes': 'Has the extension', 'extension.no': 'No extension',
    'edit': 'Edited a recipe', 'favorite': 'Marked a favourite', 'note': 'Sent a note', 'invite': 'Made an invitation link', 'gmail': 'Sent by Gmail',
    'backup': 'Saved a backup', 'update': 'Pressed Update now', 'farm-on': 'Turned the farm back on',
    'farm.visit': 'A visitor came by', 'farm.tap': 'Taps on a visitor (each one)', 'farm.grab': 'Picked a visitor up', 'farm.turned-off': 'Farm off (devices)',
    // v39.17 — shown as their keys until now
    'access.usual-colours': 'Usual colours', 'access.red-green': 'Red–green colours',
    'sound.glass': 'Spoon on a wine glass', 'sound.bell': 'The service bell', 'sound.pot': 'Wooden spoon on a pot', 'sound.muted': 'Muted',
    'setup.welcome': 'Welcome page', 'setup.account': 'Account page', 'setup.signedin': 'Signed in', 'setup.device': 'This device’s page (until v41.13)',
    'setup.device-act': 'Tapped this device’s button (until v41.13)', 'setup.ask': 'Asked for an invitation on the welcome page', 'setup.key': 'Came in by the invitation’s own link', 'setup.gift': 'Tapped Save on a recipe they were sent', 'setup.gift-in': 'Invited by that recipe', 'setup.code': 'Was e-mailed a sign-in code', 'setup.code-in': 'Signed in with the code', 'setup.card': 'Tapped Google’s own card', 'setup.taste': 'Opened “A taste first”', 'setup.taste-read': 'Had a recipe read before registering', 'setup.taste-kept': 'Brought that recipe into the kitchen',
    'setup.save-offer': 'Offered this device’s Save button', 'setup.save-offer-act': 'Tapped the Save button’s offer', 'setup.rules': 'Past the kitchen rules', 'setup.confirm': 'Asked to confirm the address',
    'setup.confirmed': 'Confirmed the address there', 'setup.choose': 'Asked: own kitchen or invitation',
    'setup.choose-out': 'Signed out at that question', 'setup.name': 'Naming the kitchen (until v41.13)', 'setup.founded': 'Made their own kitchen',
    'setup.tour': 'Took the tour', 'setup.tour-no': 'Said no to the tour', 'setup.opened': 'Kitchen opened', 'setup.empty': 'Saw the empty kitchen',
    'setup.examples': 'Examples put in their kitchen', 'setup.examples-link': 'Added the examples themselves', 'setup.recipe': 'A recipe of their own',
    'setup.offline': 'Chose “without an account” first',
    'invite-testers': 'Invited testers (the owner)', 'invite-for-other': 'Asked for an invitation for someone else', 'rank.look': 'Looked at the recipe badge'
  };
  // v40.73 — the steps of setting up, in order (Tony, 15 Dec 2026: "We need better granularity to understand the
  // problematic step"). Counted once per device (index.html setupStepCount); a step before the kitchen existed waits on
  // the device and comes with the kitchen's counts. Some are counted from older names, so a kitchen from before v40.73
  // still shows how far it got: made or joined (joined.*), opened (open / session), a recipe of its own (added.*).
  var SETUP_ORDER = [
    ['welcome', '👋 Welcome page', /^setup\.welcome$/], ['account', '🔑 Account page', /^setup\.account$/],
    ['signedin', '✅ Signed in', /^setup\.signedin$/], ['device', '📲 This device’s page (until v41.13)', /^setup\.device$/],
    ['rules', '📜 Past the kitchen rules', /^setup\.rules$/], ['confirm', '✉️ Asked to confirm the address', /^setup\.confirm$/], ['choose', '🚪 Asked: own kitchen or invitation', /^setup\.choose$/],
    ['name', '🏷️ Naming the kitchen (until v41.13)', /^setup\.name$/], ['kitchen', '🏠 Kitchen made or joined', /^(joined\.|setup\.founded$)/],
    ['opened', '🍳 Kitchen opened', /^(setup\.opened|open|session)$/], ['empty', '🍽️ Saw the empty kitchen', /^setup\.empty$/],
    ['examples', '🍝 Examples in the kitchen', /^setup\.examples(-link)?$/], ['recipe', '📝 A recipe of their own', /^(added\.|setup\.recipe$)/]
  ];
  // v41.14 — the first recipe is the finish line; this device's Save button comes after it, so it is told beside the path
  var SETUP_ASIDE = { 'setup.taste': '👀 Opened “A taste first”', 'setup.taste-read': '👀 Had a recipe read before registering', 'setup.taste-kept': '👀 Brought it into the kitchen', 'setup.ask': '✉️ Asked for an invitation on the welcome page', 'setup.key': '🔑 Came in by the invitation’s own link', 'setup.gift': '🎁 Tapped Save on a recipe they were sent', 'setup.gift-in': '🎁 Invited by that recipe', 'setup.code': '🔢 Was e-mailed a sign-in code', 'setup.code-in': '🔢 Signed in with the code', 'setup.card': '👆 Tapped Google’s own card', 'setup.save-offer': '📲 Offered this device’s Save button', 'setup.save-offer-act': '📲 Tapped it',
    'setup.device-act': '📲 Tapped this device’s button', 'setup.tour': '🧭 Took the tour', 'setup.tour-no': '🧭 Said no to the tour',
    'setup.offline': '📴 Chose “without an account” first', 'setup.confirmed': '✉️ Confirmed the address there', 'setup.choose-out': '🚪 Signed out at the kitchen question (came back later)',
    'setup.examples-link': '🍝 Added the examples themselves' };
  // { step: true } — every step this household's counts show it reached (any of the last three months)
  function setupSteps(r) {
    var got = {};
    Object.keys(r.usage || {}).forEach(function (m) { Object.keys(r.usage[m] || {}).forEach(function (k) {
      if (!(r.usage[m][k] > 0)) return;
      SETUP_ORDER.forEach(function (st) { if (st[2].test(k)) got[st[0]] = true; });
      if (SETUP_ASIDE[k]) got[k] = true; }); });
    // (a kitchen counted before v38.30 still has its recipes. v41.18 — not one that was given the examples: the number counts
    // them too, and a new kitchen holding nothing else showed "A recipe of their own", the very step we look for)
    if (r.recipesN > 0 && !got.examples) got.recipe = true;
    return got;
  }
  // the furthest step: its place in SETUP_ORDER (-1: nothing counted) and its words
  function setupFurthest(r) {
    var got = setupSteps(r), i = -1;
    SETUP_ORDER.forEach(function (st, j) { if (got[st[0]]) i = j; });
    return { i: i, label: i < 0 ? '' : SETUP_ORDER[i][1], got: got };
  }
  function setupPathHtml(r) {
    var f = setupFurthest(r);
    if (f.i < 0) return '';
    var aside = Object.keys(SETUP_ASIDE).filter(function (k) { return f.got[k]; });
    return '<div class="mg-h">Setting up</div><div class="mg-setup">' + SETUP_ORDER.map(function (st, j) {
        var on = !!f.got[st[0]], past = j < f.i;
        return '<span class="mg-step' + (on ? ' mg-on' : past ? ' mg-skip' : '') + '" title="' + escA(on ? 'Reached' : past ? 'Not counted (skipped, or from before v40.73)' : 'Not reached') + '">'
          + (on ? '✓ ' : past ? '– ' : '· ') + esc(st[1]) + '</span>'; }).join('<span class="mg-arrow" aria-hidden="true">→</span>')
      + '</div><div class="mg-muted">Got as far as: <b>' + esc(f.label) + '</b>' + (f.i < SETUP_ORDER.length - 1 ? ' — the next step was ' + esc(SETUP_ORDER[f.i + 1][1]) : '')
      + (aside.length ? '. Also: ' + aside.map(function (k) { return esc(SETUP_ASIDE[k]); }).join(' · ') : '') + '</div>';
  }
  var LANG_NAMES = { en: 'English', he: 'Hebrew', ar: 'Arabic', ru: 'Russian', fr: 'French', es: 'Spanish', de: 'German', it: 'Italian', pt: 'Portuguese', zh: 'Chinese', ja: 'Japanese', hu: 'Hungarian' };
  function useWord(k) {
    if (USE_WORDS[k]) return USE_WORDS[k];
    var m;
    if ((m = /^week\.days-(\d)$/.exec(k))) return m[1] + (m[1] === '1' ? ' day' : ' days');
    if ((m = /^lang\.([a-z-]+)$/.exec(k))) return LANG_NAMES[m[1]] || m[1];
    if ((m = /^farm\.tap-([a-z-]+)$/.exec(k))) return 'Tapped the ' + m[1];
    if ((m = /^farm\.look-([a-z-]+)$/.exec(k))) return 'Look: ' + m[1];
    if ((m = /^rank\.([a-z-]+)$/.exec(k))) return 'Reached a new rank: ' + m[1];   // v39.17
    return k;
  }
  // { feature: times } for one month → three short lists, biggest first.
  function useGroups(c) {
    var g = { added: [], from: [], other: [] };
    Object.keys(c || {}).forEach(function (k) {
      var n = c[k], grp = /^added\./.test(k) ? 'added' : /^from\./.test(k) ? 'from' : 'other';
      g[grp].push([k, n]);
    });
    Object.keys(g).forEach(function (k) { g[k].sort(function (a, b) { return b[1] - a[1]; }); });
    return g;
  }
  function useListHtml(c) {
    var g = useGroups(c), total = g.added.reduce(function (t, x) { return t + x[1]; }, 0);
    var li = function (x) { return '<span class="mg-use"><b>' + x[1] + '</b> ' + esc(useWord(x[0])) + '</span>'; };
    return (total ? '<div><b>' + total + ' recipe' + (total === 1 ? '' : 's') + ' added</b>: ' + g.added.map(li).join('') + '</div>' : '<div class="mg-muted">No recipes added.</div>')
      + (g.from.length ? '<div class="mg-muted" style="margin-top:2px;">Their sources: ' + g.from.map(li).join('') + '</div>' : '')
      + (g.other.length ? '<div style="margin-top:4px;">' + g.other.map(li).join('') + '</div>' : '');
  }
  function usePanelHtml(r) {
    var months = Object.keys(r.usage || {}).sort().reverse();
    // v39.17 — how many recipes, for every household (Tony: "is there a way I could see, as the Admin, how many recipes
    // each household keeps?"), with when its app counted them
    var rn = r.recipesN ? '<div class="mg-muted"><b>' + Number(r.recipesN).toLocaleString() + '</b> recipe' + (r.recipesN === 1 ? '' : 's') + ' in the collection'
      + (r.reportAt ? ' (counted ' + ago(r.reportAt) + ')' : '') + '</div>' : '';
    if (!months.length) return r.remote || r.copy !== 'family' ? setupPathHtml(r) + '<div class="mg-h">What they use</div>' + rn + '<div class="mg-muted">Nothing counted yet'
      + ' (counted in the beta and the test copy only).</div>' : (rn ? '<div class="mg-h">Recipes</div>' + rn : '');
    // v39.17 — Tony: "The details are a bit messy and hard to follow … Could you please put it in a table, for easier
    // readability?" The household's own counts the way 📈 Use shows a copy's: in sections, a row each, a column a month.
    var c = { months: months, n: r.usage }, used = {}, parts = [];
    var sec = function (title, cells) {
      return '<tr><td class="mg-trsec"' + (cells ? '' : ' colspan="' + (months.length + 1) + '"') + '>' + esc(title) + '</td>' + (cells || '') + '</tr>'; };
    TREND_SECTIONS.forEach(function (x) {
      var body = x.parts.map(function (p) { return trendRowsHtml(c, p, used, true); }).join('');
      if (!body) return;
      // the recipes added: how many in all, each month, on the section's own line
      var cells = /^🍲/.test(x.title) ? months.map(function (m) {
        var t = Object.keys(c.n[m] || {}).reduce(function (a, k) { return a + (/^added\./.test(k) ? c.n[m][k] : 0); }, 0);
        return '<td class="mg-c mg-trsec">' + (t ? t + ' added' : '—') + '</td>'; }).join('') : '';
      parts.push(sec(x.title, cells) + body);
    });
    var rest = trendRowsHtml(c, { label: null, test: /./ }, used, true);
    if (rest) parts.push(sec('✨ Features — times used') + rest);
    // v39.18 — Tony: "the table it too wide … the eyes have to travel a long distance between the title and its value
    // … turn it into 2 narrower tables, side by side": the sections in two columns, about as long as each other (one
    // under the other on a narrow screen)
    var head = '<tr><th class="mg-trk"></th>' + months.map(function (m) { return '<th class="mg-c">' + esc(mon(m) + ' ' + m.slice(0, 4)) + '</th>'; }).join('') + '</tr>';
    return setupPathHtml(r) + '<div class="mg-h">What they use</div>' + rn + twoColumns(parts, months.length, function (x) {
      return '<div class="mg-scroll"><table class="mg-table mg-trend mg-usetab">' + head + x.join('') + '</table></div>'; });
  }
  // v39.19 — sections in two columns about as long as each other, in their order (left first); one under the other
  // where two do not fit — a column is as wide as its tables need (a label and a column a month), never wider.
  // (Tony: "the eyes have to travel a long distance between the title and its value … 2 narrower tables, side by side")
  function twoColumns(parts, nMonths, wrap) {
    var size = function (h) { return (h.match(/<tr/g) || []).length + (/mg-card/.test(h) ? 3 : 0); }, total = parts.reduce(function (t, h) { return t + size(h); }, 0);
    var cols = [[], []], filled = 0;
    parts.forEach(function (h) { var n = size(h); cols[cols[1].length || (filled && filled + n / 2 > total / 2) ? 1 : 0].push(h); if (!cols[1].length) filled += n; });
    var minW = Math.min(1100, 230 + 80 * Math.max(1, nMonths));
    return '<div class="mg-usegrid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,' + minW + 'px),1fr));max-width:' + (2 * minW + 260) + 'px;">'
      + cols.filter(function (x) { return x.length; }).map(function (x) { return '<div class="mg-col">' + wrap(x) + '</div>'; }).join('') + '</div>';
  }
  // ─── v38.30: 📈 TRENDS (Worker v76 `trends`) ──────────────────────────────────
  // Tony: "I'd like to understand trends and foresee needs before they arise." Every copy's counts,
  // added up by month (newest first), in sections; a share of its group where that says more than the
  // number. The tables come from the server's sums (24 months); an older server: the view below.
  var SETUP_KEYS = ['setup.welcome', 'setup.taste', 'setup.taste-read', 'setup.ask', 'setup.gift', 'setup.account', 'setup.code', 'setup.code-in', 'setup.card', 'setup.offline', 'setup.signedin', 'setup.device', 'setup.device-act', 'setup.rules', 'setup.key', 'setup.gift-in', 'setup.confirm', 'setup.confirmed', 'setup.choose',
    'setup.choose-out', 'setup.name', 'setup.founded', 'setup.tour', 'setup.tour-no', 'setup.opened', 'setup.empty', 'setup.examples', 'setup.examples-link', 'setup.taste-kept', 'setup.recipe', 'setup.save-offer', 'setup.save-offer-act'];
  var TREND_SECTIONS = [
    { title: '🗓 How often', note: 'Visits, and when. “Days a week” and “Times a week”: per device, for each week it was used.', parts: [
      { label: null, test: /^(session|open|offline)$/ },
      { label: 'Days a week', test: /^week\.days-/, share: true, order: function (k) { return +k.slice(-1); } },
      { label: 'Times a week', test: /^week\.opens-/, share: true, order: function (k) { return ['1', '2-3', '4-7', '8-14', '15-plus'].indexOf(k.slice(11)); } },
      { label: 'Time of day', test: /^time\./, share: true, order: function (k) { return ['morning', 'midday', 'evening', 'night'].indexOf(k.slice(5)); } },
      { label: 'Day of the week', test: /^day\./, share: true, order: function (k) { return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'].indexOf(k.slice(4)); } } ] },
    { title: '🔑 Signing in', note: 'Each sign-in; new accounts; and once a month per device, the kind of account in use.', parts: [
      { label: 'Signed in with', test: /^signin\./, share: true }, { label: 'New accounts', test: /^signup\./, share: true },
      { label: 'Accounts in use (devices)', test: /^account\./, share: true } ] },
    { title: '🚪 How they came', note: 'How each new device first reached the app, and how its person came into a household.', parts: [
      { label: 'First reached the app through', test: /^first\./, share: true }, { label: 'Into a household', test: /^joined\./, share: true },
      { label: 'Bringing others', test: /^(invite|share-app|link-request|install)$/ } ] },
    { title: '🧭 Setting up', note: 'Once per device, in the order a newcomer meets them (v40.73). A step before the kitchen existed is counted with the kitchen.', parts: [
      { label: null, test: /^setup\./, order: function (k) { var i = SETUP_KEYS.indexOf(k); return i < 0 ? 99 : i; } } ] },
    { title: '🍲 Recipes added', note: '', parts: [
      { label: 'How', test: /^added\./, share: true }, { label: 'From which kind of site', test: /^from\./, share: true } ] },
    { title: '🐑 The farm', note: '', parts: [
      { label: null, test: /^(farm|farm\.visit|farm\.tap|farm\.grab|farm-off|farm-on)$/ },
      { label: 'Which animal was tapped', test: /^farm\.tap-/, share: true },
      { label: 'Look (devices, monthly)', test: /^farm\.(look-|turned-off)/, share: true } ] },
    { title: '📱 Devices and settings', note: 'Once a month per device.', parts: [
      { label: 'Device', test: /^device\./, share: true }, { label: 'Browser', test: /^browser\./, share: true },
      { label: 'Installed', test: /^installed\./, share: true }, { label: 'Language', test: /^lang\./, share: true },
      { label: 'Light or dark', test: /^theme\./, share: true }, { label: 'Browser extension (computers)', test: /^extension\./, share: true },
      { label: 'Colours (♿ Accessibility)', test: /^access\./, share: true }, { label: 'Arrival sound', test: /^sound\./, share: true } ] }
  ];
  async function loadTrends() {
    try {
      var t = await window._fbUser.getIdToken();
      var r = await fetch(WORKER_ENDPOINT, { method: 'POST', headers: workerHeaders(),
        body: workerBody({ action: 'meter-admin', op: 'trends', idToken: t }), signal: AbortSignal.timeout(20000) });
      var d = {}; try { d = await r.json(); } catch (e) {}
      if (!r.ok || !Array.isArray(d.rows)) throw new Error((d && d.error) || ('the server answered ' + r.status + (r.ok ? ' — it needs Worker v76 or newer' : '')));
      S.trends = d; S.trendsError = '';
    } catch (e) { S.trends = null; S.trendsError = String((e && e.message) || e); }
    return true;
  }
  // { copy: { months: [newest…], n: { month: { key: n } }, hh: { month: households } } }
  function trendsByCopy() {
    var out = {};
    ((S.trends && S.trends.rows) || []).forEach(function (x) {
      var c = out[copyOf(x.project)] = out[copyOf(x.project)] || { n: {}, hh: {} };
      (c.n[x.month] = c.n[x.month] || {})[x.k] = x.n;
    });
    ((S.trends && S.trends.counted) || []).forEach(function (x) { var c = out[copyOf(x.project)]; if (c) c.hh[x.month] = x.households; });
    Object.keys(out).forEach(function (c) { out[c].months = Object.keys(out[c].n).sort().reverse().slice(0, 12); });
    return out;
  }
  function trendRowsHtml(c, part, used, plain) {
    var keys = {};
    c.months.forEach(function (m) { Object.keys(c.n[m]).forEach(function (k) { if (part.test.test(k) && !used[k]) keys[k] = (keys[k] || 0) + c.n[m][k]; }); });
    var list = Object.keys(keys);
    if (!list.length) return '';
    list.forEach(function (k) { used[k] = 1; });
    list.sort(part.order ? function (a, b) { return part.order(a) - part.order(b); } : function (a, b) { return keys[b] - keys[a]; });
    var tot = {};
    if (part.share && !plain) c.months.forEach(function (m) { tot[m] = list.reduce(function (t, k) { return t + (c.n[m][k] || 0); }, 0); });
    return (part.label ? '<tr><td colspan="' + (c.months.length + 1) + '" class="mg-trsub">' + esc(part.label) + '</td></tr>' : '')
      + list.map(function (k) {
        return '<tr><td class="mg-trk">' + esc(useWord(k)) + '</td>' + c.months.map(function (m) {
          var n = c.n[m][k] || 0;
          return '<td class="mg-c">' + (n ? '<b>' + n + '</b>' + (part.share && !plain && tot[m] ? ' <span class="mg-muted">' + Math.round(n / tot[m] * 100) + '%</span>' : '') : '<span class="mg-muted">—</span>') + '</td>';
        }).join('') + '</tr>';
      }).join('');
  }
  function trendsHtml() {
    var byCopy = trendsByCopy(), names = Object.keys(byCopy).sort(function (a, b) { return a === 'beta' ? -1 : b === 'beta' ? 1 : a < b ? -1 : 1; });
    var intro = '<div class="mg-muted" style="margin-bottom:10px;">How the households use the app, month by month — counted by their apps (the beta and the test copy), names and numbers only. Each household’s own counts are in its details (🏠 Households → a row).</div>';
    if (!names.length) return intro + '<div class="mg-empty">Nothing counted yet.</div>';
    if (names.indexOf(S.useCopy) === -1) S.useCopy = names[0];
    var c = byCopy[S.useCopy];
    var pick = '<div class="mg-tools" style="margin-bottom:10px;">' + names.map(function (n) {
      return '<button type="button" class="mg-btn' + (S.useCopy === n ? ' mg-primary' : '') + '" onclick="mknManage.useCopy(' + jsA(n) + ')">' + esc(n) + '</button>'; }).join('')
      + '<button type="button" class="mg-btn" onclick="mknManage.trendsCsv()">📋 Copy as a table</button></div>';
    var head = '<tr><th class="mg-trk">' + '</th>' + c.months.map(function (m) { return '<th class="mg-c">' + esc(mon(m) + ' ' + m.slice(0, 4)) + '</th>'; }).join('') + '</tr>'
      + '<tr><td class="mg-trk mg-muted">Households counted</td>' + c.months.map(function (m) { return '<td class="mg-c mg-muted">' + (c.hh[m] || 0) + '</td>'; }).join('') + '</tr>';
    var used = {}, out = TREND_SECTIONS.map(function (sec) {
      var rows = sec.parts.map(function (p) { return trendRowsHtml(c, p, used); }).join('');
      return rows ? sectionTable(sec.title, sec.note, head, rows) : '';
    });
    var rest = trendRowsHtml(c, { label: null, test: /^(?!added\.|from\.)/ }, used);   // every other feature, most used first
    if (rest) out.splice(4, 0, sectionTable('✨ Features', 'How many times each was used.', head, rest));
    // v39.19 — Tony: "The table in the "📈 Use" tab is too wide as well … make the tables narrower and place them side
    // by side, like we did with the Households tables"
    return intro + pick + doorHtml(S.useCopy) + sizesHtml() + twoColumns(out.filter(Boolean), c.months.length, function (x) { return x.join(''); });
  }
  // v41.85 (Worker v130) — who came to the welcome page, and how far: totals only, so also of those who never had a kitchen.
  // "Stopped here": reached this step in the last 30 days, and not the next one of the road.
  var DOOR_ROAD = [['welcome', '👋 Came to the welcome page'], ['account', '🔑 Chose a way in'], ['signedin', '✅ Signed in'], ['rules', '📜 Agreed to the kitchen rules'], ['opened', '🍳 Have a kitchen open']];
  var DOOR_ASIDE = [['taste', '👀 Opened “A taste first”'], ['ask', '✉️ Asked for an invitation'], ['offline', '📴 Chose “without an account”'], ['card', '👆 Used Google’s own card'], ['code', '✉️ Was e-mailed a code'], ['code-in', '✉️ Came in with that code'],
    ['key', '🔑 Came by an invitation’s own link'], ['gift-in', '🎁 Invited by a recipe they were sent'], ['confirm', '✉️ Asked to confirm the address'], ['confirmed', '✉️ Confirmed it there'], ['choose', '🚪 Asked: own kitchen or invitation'], ['choose-out', '🚪 Signed out at that question'], ['founded', '🏠 Made their own kitchen']];
  function doorSums(copy) {
    var o = { d7: {}, d30: {}, m: {}, any: false };
    ((S.trends && S.trends.setupDays) || []).forEach(function (x) {
      if (copyOf(x.project) !== copy) return;
      o.any = true; o.d7[x.step] = (o.d7[x.step] || 0) + (x.d7 || 0); o.d30[x.step] = (o.d30[x.step] || 0) + (x.d30 || 0);
      (o.m[x.month] = o.m[x.month] || {})[x.step] = x.n;
    });
    return o;
  }
  function doorHtml(copy) {
    if (!S.trends || !Array.isArray(S.trends.setupDays)) return '';   // an older server
    var o = doorSums(copy), title = '🚪 Before they have a kitchen', note = 'Each device once per step, on the day it reached it. Totals only: no name, no address, no mark of the device. Counted since v41.85; someone who signs in on a further device counts as one who came.';
    if (!o.any) return sectionCard(title, note, '<div class="mg-muted">Nothing counted yet.</div>');
    var came = o.d30.welcome || 0, have = o.d30.opened || 0, left = Math.max(0, came - have), ms = Object.keys(o.m).sort().reverse().slice(0, 6);
    var say = came ? '<div style="margin:2px 0 8px;">In the last 30 days <b>' + came + '</b> came to the welcome page and <b>' + have + '</b> have a kitchen open: <b>' + left + '</b> left before it (' + Math.round(left / came * 100) + '%)'
      + (o.d30.offline ? ', ' + o.d30.offline + ' chose to use the app without an account' : '') + '.</div>' : '';
    var cell = function (n) { return '<td class="mg-c">' + (n ? '<b>' + n + '</b>' : '<span class="mg-muted">—</span>') + '</td>'; };
    var row = function (st, next) {
      return '<tr><td class="mg-trk">' + esc(st[1]) + '</td>' + cell(o.d7[st[0]]) + cell(o.d30[st[0]])
        + (next === undefined ? '<td class="mg-c"></td>' : cell(next ? Math.max(0, (o.d30[st[0]] || 0) - (o.d30[next[0]] || 0)) : 0)) + ms.map(function (m) { return cell(o.m[m][st[0]]); }).join('') + '</tr>'; };
    var seen = function (st) { return ms.some(function (m) { return o.m[m][st[0]]; }); };
    return sectionCard(title, note, say + '<div class="mg-scroll" style="max-width:' + (430 + 80 * ms.length) + 'px;"><table class="mg-table mg-trend"><tr><th class="mg-trk"></th><th class="mg-c">7 days</th><th class="mg-c">30 days</th><th class="mg-c">Stopped here</th>'
      + ms.map(function (m) { return '<th class="mg-c">' + esc(mon(m) + ' ' + m.slice(0, 4)) + '</th>'; }).join('') + '</tr>'
      + DOOR_ROAD.map(function (st, i) { return row(st, DOOR_ROAD[i + 1] || null); }).join('')
      + (DOOR_ASIDE.some(seen) ? '<tr><td colspan="' + (4 + ms.length) + '" class="mg-trsub">On the way</td></tr>' + DOOR_ASIDE.filter(seen).map(function (st) { return row(st); }).join('') : '') + '</table></div>');
  }
  function sectionCard(title, note, body) {
    return '<div class="mg-card"><div class="mg-ptop"><b>' + esc(title) + '</b></div><div class="mg-muted" style="margin:2px 0 6px;">' + esc(note) + '</div>' + body + '</div>'; }
  function sectionTable(title, note, head, rows) {
    return '<div class="mg-card"><div class="mg-ptop"><b>' + esc(title) + '</b></div>' + (note ? '<div class="mg-muted" style="margin:2px 0 6px;">' + esc(note) + '</div>' : '')
      + '<div class="mg-scroll"><table class="mg-table mg-trend">' + head + rows + '</table></div></div>';
  }
  // How big the collections are now (each household's last summary, Worker v76).
  function sizesHtml() {
    var b = { '1–9': 0, '10–49': 0, '50–199': 0, '200 or more': 0 }, any = 0;
    S.rows.forEach(function (r) {
      var n = r.copy === S.useCopy && !r.deleted && r.recipesN;
      if (!n) return;
      any++; b[n < 10 ? '1–9' : n < 50 ? '10–49' : n < 200 ? '50–199' : '200 or more']++;
    });
    if (!any) return '';
    return '<div class="mg-card"><div class="mg-ptop"><b>📚 How big the collections are</b><span class="mg-muted">' + any + ' household' + (any === 1 ? '' : 's') + ', now</span></div>'
      + Object.keys(b).map(function (k) { return '<span class="mg-use">' + esc(k) + ' recipes: <b>' + b[k] + '</b></span>'; }).join('') + '</div>';
  }
  function trendsCsvText() {
    var c = trendsByCopy()[S.useCopy];
    if (!c) return '';
    var keys = {};
    c.months.forEach(function (m) { Object.keys(c.n[m]).forEach(function (k) { keys[k] = 1; }); });
    var months = c.months.slice().reverse();
    var lines = [['Copy: ' + S.useCopy, 'Name'].concat(months)].concat([['Households counted', ''].concat(months.map(function (m) { return c.hh[m] || 0; }))])
      .concat(Object.keys(keys).sort().map(function (k) { return [useWord(k), k].concat(months.map(function (m) { return c.n[m][k] || 0; })); }));
    return lines.map(function (row) { return row.map(function (x) { x = String(x); return /[\t\n"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join('\t'); }).join('\n');
  }
  // Every household of a copy, added up, month by month.
  function useHtml() {
    if (S.trends) return trendsHtml();
    if (S.trendsLoading) return '<div class="mg-empty">⏳ Adding up every month…</div>';
    var copies = {};
    S.rows.forEach(function (r) { if (r.usage) (copies[r.copy] = copies[r.copy] || []).push(r); });
    var names = Object.keys(copies).sort(function (a, b) { return a === 'beta' ? -1 : b === 'beta' ? 1 : a < b ? -1 : 1; });
    var intro = '<div class="mg-muted" style="margin-bottom:10px;">How the testers’ households use the app, added up — counted by their apps (the beta and the test copy), names and numbers only. Each household’s own counts are in its details (🏠 Households → a row).</div>';
    if (!names.length) return intro + '<div class="mg-empty">Nothing counted yet.</div>';
    if (names.indexOf(S.useCopy) === -1) S.useCopy = names[0];
    var pick = '<div class="mg-tools" style="margin-bottom:10px;">' + names.map(function (c) {
      return '<button type="button" class="mg-btn' + (S.useCopy === c ? ' mg-primary' : '') + '" onclick="mknManage.useCopy(' + jsA(c) + ')">' + esc(c) + ' (' + copies[c].length + ')</button>'; }).join('') + '</div>';
    var sum = {}, active = {};
    copies[S.useCopy].forEach(function (r) {
      Object.keys(r.usage).forEach(function (m) {
        var c = sum[m] = sum[m] || {};
        active[m] = (active[m] || 0) + 1;
        Object.keys(r.usage[m]).forEach(function (k) { c[k] = (c[k] || 0) + r.usage[m][k]; });
      });
    });
    return intro + pick + Object.keys(sum).sort().reverse().map(function (m) {
      return '<div class="mg-card"><div class="mg-ptop"><b>' + mon(m) + ' ' + m.slice(0, 4) + '</b><span class="mg-muted">' + active[m] + ' household' + (active[m] === 1 ? '' : 's') + ' counted</span></div>'
        + useListHtml(sum[m]) + '</div>';
    }).join('');
  }

  // ─── v38.18: 📝 THE END-OF-BETA QUESTION (Worker v71) ─────────────────────────
  // Prepared, not sent (Tony). Sent per copy from here; answers read here.
  var SURVEY_ID = 'end-of-beta-1';
  var SURVEY_COPIES = [['my-kitchen-notes-beta', 'beta'], ['tonys-recipes-test', 'test']];
  async function loadSurvey() {
    try {
      var t = await window._fbUser.getIdToken();
      var r = await fetch(WORKER_ENDPOINT, { method: 'POST', headers: workerHeaders(),
        body: workerBody({ action: 'meter-admin', op: 'survey-list', idToken: t }), signal: AbortSignal.timeout(20000) });
      var d = {}; try { d = await r.json(); } catch (e) {}
      if (!r.ok || !Array.isArray(d.surveys)) throw new Error((d && d.error) || ('the server answered ' + r.status + (r.ok ? ' — it needs Worker v71 or newer' : '')));
      S.survey = d; S.surveyError = '';
    } catch (e) { S.survey = null; S.surveyError = String((e && e.message) || e); }
    return true;
  }
  function surveyWords(list, key) {
    var q = typeof surveyQuestions === 'function' ? surveyQuestions() : null, m = {};
    ((q && q[key]) || []).forEach(function (c) { m[c[0]] = c[1]; });
    return function (v) { return m[v] || v || '—'; };
  }
  function surveyAnswers() {
    return ((S.survey && S.survey.answers) || []).filter(function (a) { return a.survey === SURVEY_ID; })
      .map(function (a) { return Object.assign({}, a, { copy: COPY_NAME[a.project] || a.project }); });
  }
  function surveyText(list) {
    var keepW = surveyWords(null, 'keep'), priceW = surveyWords(null, 'price');
    return 'The end-of-beta question — ' + list.length + ' answer' + (list.length === 1 ? '' : 's') + ', copied ' + new Date().toLocaleString() + '\n\n'
      + list.map(function (a, i) {
          return '=== ' + (i + 1) + '. ' + (a.email || a.uid) + (a.household ? ' (' + a.household + ')' : '') + ' · ' + a.copy + ' · ' + new Date(a.at || 0).toLocaleString() + ' · ' + (a.lang || '') + ' ===\n'
            + 'Keep using: ' + keepW(a.keep) + '\nWould pay a month: ' + priceW(a.price) + '\nOne thing to change or add: ' + (a.change || '—') + '\nAnything else: ' + (a.other || '—');
        }).join('\n\n');
  }
  function countsHtml(list, key, words) {
    var q = typeof surveyQuestions === 'function' ? surveyQuestions() : { keep: [], price: [] };
    var total = list.filter(function (a) { return a[key]; }).length;
    return (q[key] || []).map(function (c) {
      var n = list.filter(function (a) { return a[key] === c[0]; }).length, pct = total ? Math.round(n / total * 100) : 0;
      return '<div class="mg-svrow"><span class="mg-svlab">' + esc(c[1]) + '</span><span class="mg-bar mg-svbar"><span style="width:' + pct + '%;background:var(--terracotta-fill);display:block;height:100%;"></span></span><b>' + n + '</b></div>';
    }).join('');
  }
  function surveyHtml() {
    if (S.surveyError) return '<div class="mg-note">The question could not be read: ' + esc(S.surveyError) + '</div>';
    if (!S.survey) return '<div class="mg-empty">⏳ Reading…</div>';
    var list = surveyAnswers();
    var status = SURVEY_COPIES.map(function (c) {
      var sv = (S.survey.surveys || []).filter(function (x) { return x.project === c[0] && x.survey === SURVEY_ID; })[0];
      var n = list.filter(function (a) { return a.project === c[0]; }).length;
      var word = !sv ? '<b>not sent</b>' : sv.closed_at ? 'asked ' + new Date(sv.opened_at).toLocaleDateString() + ' – ' + new Date(sv.closed_at).toLocaleDateString() + ', no longer asked'
        : '<b>being asked</b> since ' + new Date(sv.opened_at).toLocaleDateString();
      var btn = sv && !sv.closed_at ? '<button type="button" class="mg-btn" onclick="mknManage.surveyClose(' + jsA(c[0]) + ')">■ Stop asking</button>'
        : '<button type="button" class="mg-btn mg-primary" onclick="mknManage.surveySend(' + jsA(c[0]) + ')">📤 ' + (sv ? 'Ask again' : 'Send to the ' + c[1] + '’s testers…') + '</button>';
      return '<div class="mg-svcopy"><span class="mg-copy">' + esc(c[1]) + '</span> ' + word + ' · ' + n + ' answer' + (n === 1 ? '' : 's') + ' ' + btn + '</div>';
    }).join('');
    var head = '<div class="mg-muted" style="margin-bottom:8px;">Three questions and room for anything else. Nobody is asked until you send it; each tester is then asked once, the next time they open the app (“Later” waits a day).</div>'
      + '<div class="mg-tools" style="margin-bottom:10px;"><button type="button" class="mg-btn" onclick="mknManage.surveyPreview()">👁 Preview</button>'
      + (list.length ? '<button type="button" class="mg-btn" onclick="mknManage.surveyCopy()">📋 Copy answers</button>' : '')
      + '<button type="button" class="mg-btn" onclick="mknManage.surveyReload()">↻</button></div>' + status;
    if (!list.length) return head + '<div class="mg-empty">No answers yet.</div>';
    var written = list.filter(function (a) { return a.change || a.other; });
    return head
      + '<div class="mg-card"><div class="mg-h">Would you keep using it?</div>' + countsHtml(list, 'keep') + '</div>'
      + '<div class="mg-card"><div class="mg-h">What would you pay each month?</div>' + countsHtml(list, 'price') + '</div>'
      + '<div class="mg-card"><div class="mg-h">In their words (' + written.length + ')</div>' + (written.length ? written.map(function (a) {
          return '<div class="mg-svword"><div class="mg-muted">' + esc(a.email || '') + ' · ' + esc(a.household || '') + ' · <span class="mg-copy">' + esc(a.copy) + '</span> · ' + new Date(a.at || 0).toLocaleDateString() + '</div>'
            + (a.change ? '<div class="mg-text" dir="auto"><b>Change or add:</b> ' + esc(a.change) + '</div>' : '')
            + (a.other ? '<div class="mg-text" dir="auto"><b>Anything else:</b> ' + esc(a.other) + '</div>' : '') + '</div>';
        }).join('') : '<div class="mg-muted">Nothing written yet.</div>') + '</div>';
  }

  function sorted(all) {
    var q = S.q.trim().toLowerCase();
    var list = S.rows.filter(function (r) {
      if (!all && S.hideGone && (r.deleted || r.movedOld)) return false;   // v39.07 (the CSV keeps them)
      if (!q) return true;
      return [r.name, r.code, r.owner, r.copy, r.deleted ? 'deleted ' + r.deleted.by : ''].concat(r.members.map(function (m) { return m.email || ''; })).join(' ').toLowerCase().indexOf(q) !== -1;
    });
    var key = { name: function (r) { return r.name.toLowerCase(); }, copy: function (r) { return r.copy; }, owner: function (r) { return r.owner; },
                members: function (r) { return r.members.length; }, month: function (r) { return r.month; },
                cap: function (r) { return r.cap == null ? 1e9 : r.cap; }, links: function (r) { return r.links.length; },
                referred: function (r) { return r.referred; }, seen: function (r) { return r.lastSeen; },
                recipes: function (r) { return r.recipesN || 0; }, setup: function (r) { return setupFurthest(r).i; } }[S.sort] || function (r) { return r.month; };   // v39.17; v40.73
    return list.sort(function (a, b) {
      if (!!a.deleted !== !!b.deleted) return a.deleted ? 1 : -1;     // v37.72 — the deleted ones last
      var x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * S.dir; });
  }

  function barHtml(r) {
    if (r.cap == null) return '<span class="mg-num">' + money(r.month) + '</span>';
    var pct = r.cap > 0 ? Math.min(100, Math.round(r.month / r.cap * 100)) : 100;
    var tone = pct >= 100 ? 'var(--danger)' : pct >= 80 ? '#C98A14' : 'var(--ok-text)';
    return '<div class="mg-num">' + money(r.month) + ' <span class="mg-muted">of ' + money(r.cap) + '</span></div>'
      + '<div class="mg-bar"><div style="width:' + pct + '%;background:' + tone + ';"></div></div>';
  }
  function th(key, label) {
    return '<th' + (key === 'name' || key === 'owner' ? ' class="mg-k' + key + '"' : ' data-col="' + key + '"')
      + (S.sort === key ? ' aria-sort="' + (S.dir < 0 ? 'descending' : 'ascending') + '"' : '') + '><button type="button" class="mg-sort" onclick="mknManage.sortBy(\'' + key + '\')">' + label
      + (S.sort === key ? (S.dir < 0 ? ' ▾' : ' ▴') : '') + '</button></th>';
  }
  // v39.88 — Tony: "Present it as a compressed table of 1 line per household … Clicking a line will expand only that
  // line to present all values currently displayed. A click on this one will open the full description currently
  // triggered by clicking it. There should also be an "expend/collapse" all toggle button."
  function lineOpen(k) { return S.allLines ? !S.closed[k] : !!S.lines[k]; }
  // v39.98 — Tony, 19 Nov 2026: "allow the collapse of an expanded household by clicking again the downwards arrow next
  // to its name. Otherwise, in order to collapse a single household, I need to scroll all the way up and click Expand
  // all and then collapse all." The ▾/▸ is a button of its own: it folds or opens that line, wherever it is.
  function lineSet(k, open) {
    if (S.allLines) { if (open) delete S.closed[k]; else S.closed[k] = true; }
    else if (open) { S.lines = {}; S.lines[k] = true; }     // one at a time, as a tap on the line
    else delete S.lines[k];
  }
  // v39.98 — Tony: "make the email address and the identifier, in each household, copy to the clipboard when clicked.
  // Same as we have the identifier behave on the main page." Tap → copied, "✅ Copied!" for a moment in its place.
  function copyable(text, cls) {
    if (!text) return '<span class="' + cls + '">—</span>';
    // (the window is drawn again when its notes arrive: what was just copied still says so)
    var just = S.copied && S.copied.t === text && Date.now() - S.copied.at < 1800;
    return '<button type="button" class="mg-cp ' + cls + (just ? ' mg-copied' : '') + '" dir="ltr" data-copy="' + escA(text) + '" title="Click to copy it to the clipboard"'
      + ' aria-label="' + escA(text + ' — click to copy it to the clipboard') + '" onclick="event.stopPropagation();mknManage.copyText(this)"'
      + ' onkeydown="event.stopPropagation()"><span class="mg-cpt">' + esc(text) + '</span><span class="mg-cpdone" aria-hidden="true">✅ Copied!</span></button>';
  }
  function nameOf(r) { return r.name || (r.anonymised ? '(name removed after six months)' : '(no name)'); }
  function monthTone(r) {
    if (r.cap == null) return '';
    var pct = r.cap > 0 ? r.month / r.cap * 100 : 100;
    return pct >= 100 ? 'var(--danger)' : pct >= 80 ? '#C98A14' : '';
  }
  function beforeText(r) { return r.months.length ? r.months.slice(1).reverse().map(function (m) { return money(m.usd); }).join(' · ') : '—'; }
  function linksText(r) { return r.links.length ? r.links.map(function (l) { return l.name || l.code; }).join(', ') : '—'; }
  function one(v, cls) { return '<div class="mg-1l' + (cls ? ' ' + cls : '') + '">' + v + '</div>'; }
  function lineHtml(r, multi) {
    var open = lineOpen(r.key), tone = monthTone(r);
    return '<tr class="mg-row' + (open ? ' mg-x' : '') + (S.open === r.key ? ' mg-open' : '') + (r.deleted ? ' mg-deleted' : '') + (r.movedOld ? ' mg-movedold' : '')
      + '" tabindex="0" aria-expanded="' + open + '" data-key="' + escA(r.key) + '" onclick="mknManage.lineTap(' + jsA(r.key) + ')"'
      + ' onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();mknManage.lineTap(' + jsA(r.key) + ');}">'
      // (the name in a box of its own direction: a Hebrew name is cut at its end, not its beginning)
      + '<td class="mg-kname"><div class="mg-ncell"><button type="button" class="mg-chev" aria-expanded="' + open + '" aria-label="' + (open ? 'Fold this household' : 'Open this household') + '"'
          + ' onclick="event.stopPropagation();mknManage.lineChev(' + jsA(r.key) + ')" onkeydown="event.stopPropagation()">' + (open ? '▾' : '▸') + '</button>'
          + (r.deleted ? '<span class="mg-mark" aria-hidden="true">\u{1F5D1}</span>' : r.movedOld ? '<span class="mg-mark" aria-hidden="true">\u{1F4E6}</span>' : '')
          + '<div class="mg-1l mg-wide" dir="auto"><span class="mg-name">' + esc(nameOf(r)) + '</span></div></div></td>'
      + (multi ? '<td data-col="copy" data-label="Copy">' + one('<span class="mg-copy">' + esc(r.copy) + '</span>') + '</td>' : '')
      + '<td class="mg-kowner mg-email" data-label="Owner">' + one(esc(r.owner || '—'), 'mg-wide') + '</td>'
      + '<td class="mg-c" data-col="members" data-label="Members">' + r.members.length + '</td>'
      + '<td class="mg-c" data-col="recipes" data-label="Recipes"' + (r.recipesN && r.reportAt ? ' title="' + escA('Counted by their app ' + ago(r.reportAt)) + '"' : '') + '>'
      + (r.recipesN ? Number(r.recipesN).toLocaleString() : '—') + '</td>'   // v39.17
      + (function () { var f = setupFurthest(r); return '<td data-col="setup" data-label="Setup"' + (f.i >= 0 ? ' title="' + escA('Got as far as: ' + f.label) + '"' : '') + '>'
          + one(f.i < 0 ? '—' : esc(f.label)) + '</td>'; })()   // v40.73
      + '<td data-col="month" data-label="AI this month">' + one('<span class="mg-num"' + (tone ? ' style="color:' + tone + ';font-weight:700;"' : '') + '>' + money(r.month) + '</span>') + '</td>'
      + '<td class="mg-c" data-col="cap" data-label="AI cap"' + (r.capSet ? ' title="Set for this household"' : '') + '>' + one(r.cap == null ? '—' : money(r.cap)) + '</td>'
      + '<td class="mg-muted" data-col="before" data-label="AI before">' + one(beforeText(r)) + '</td>'
      + '<td data-col="links" data-label="Linked with">' + one(esc(linksText(r)), 'mg-wide') + '</td>'
      + '<td class="mg-c" data-col="referred" data-label="Shared the app">' + (r.referred || '—') + '</td>'
      + '<td data-col="seen" data-label="Last active" title="' + escA(ago(r.lastSeen)) + '">' + one(ago(r.lastSeen).replace(/ ago$/, '')) + '</td></tr>';
  }
  // The line opened: every value of the line, in full, under it; a tap on it (or its button) opens the details as before.
  function lineMoreHtml(r, multi, span, beforeLabel) {
    function item(label, v) { return '<div class="mg-xi"><span class="mg-xl">' + label + '</span><span class="mg-xv">' + v + '</span></div>'; }
    return '<tr class="mg-more' + (r.deleted ? ' mg-deleted' : '') + '" data-key="' + escA(r.key) + '" onclick="mknManage.show(' + jsA(r.key) + ')"><td colspan="' + span + '">'
      + '<div class="mg-xtop"><span class="mg-name" dir="auto">' + esc(nameOf(r)) + '</span> ' + copyable(r.code, 'mg-muted mg-code') + '</div>'
      + (r.deleted ? '<div class="mg-gone">\u{1F5D1} ' + esc(deletedText(r.deleted)) + '</div>' : '')
      + (r.movedOld ? '<div class="mg-muted">\u{1F4E6} Moved to the beta \u2014 the old copy, kept until it is cleared</div>' : '')
      + (r.left && r.left.length ? '<div class="mg-muted">' + r.left.length + ' left (deleted their account)</div>' : '')
      + '<div class="mg-xgrid">'
      + (multi ? item('Copy', '<span class="mg-copy">' + esc(r.copy) + '</span>') : '')
      + item('Owner', copyable(r.owner, 'mg-email') + (r.owner && !r.deleted ? ' <button type="button" class="mg-btn mg-pwbtn" title="E-mails them a link to choose a new password themselves \u2014 you never see it" onclick="event.stopPropagation();mknManage.resetPw(' + jsA(r.key) + ',' + jsA(r.owner) + ')">\u{1F511} Reset password</button>' : ''))
      + item('Members', String(r.members.length))
      + item('Recipes', r.recipesN ? Number(r.recipesN).toLocaleString() + (r.reportAt ? ' <span class="mg-muted">(counted ' + ago(r.reportAt) + ')</span>' : '') : '—')
      + item('Setup', (function () { var f = setupFurthest(r); return f.i < 0 ? '—' : 'got as far as ' + esc(f.label); })())   // v40.73
      + item('AI this month', '<div class="mg-xbar">' + barHtml(r) + '</div>')
      + item('AI cap', r.cap == null ? '—' : money(r.cap) + (r.capSet ? ' ✎' : ''))
      + item(esc(beforeLabel), beforeText(r))
      + item('Linked with', esc(linksText(r)))
      + item('Shared the app', String(r.referred || '—'))
      + item('Last active', ago(r.lastSeen))
      + '</div><div class="mg-xfoot"><button type="button" class="mg-btn" onclick="event.stopPropagation();mknManage.show(' + jsA(r.key) + ')">'
      + (S.open === r.key ? '✕ Close its details' : '📋 All its details') + '</button></div></td></tr>';
  }
  function render() {
    var ov = document.getElementById('manageOverlay');
    if (!ov) return;
    var body = ov.querySelector('.mg-body');
    var env = String((window.APP_CONFIG && APP_CONFIG.environment) || 'live');
    var copies = [['live', 'family', APP_CONFIG.liveSiteUrl], ['test', 'test', APP_CONFIG.testCopy && APP_CONFIG.testCopy.siteUrl],
                  ['beta', 'beta', APP_CONFIG.betaCopy && APP_CONFIG.betaCopy.siteUrl]]
      .filter(function (c) { return c[2] && c[0] !== env; });
    // v37.70 — each copy has its own households: one tap opens another copy's list.
    var multi = S.rows.some(function (r) { return r.remote; });
    var nDel = S.rows.filter(function (r) { return r.deleted; }).length;
    var nOld = S.rows.filter(function (r) { return r.movedOld && !r.deleted; }).length;   // v38.31 — the family's old copies
    var others = copies.length ? '<div class="mg-muted" style="margin-top:4px;">' + (multi ? 'Their own pages: ' : 'Other copies: ') + copies.map(function (c) {
        return '<a class="mg-link" href="' + escA(c[2] + '?manage') + '" target="_blank" rel="noopener">' + esc(c[1]) + ' \u2197</a>'; }).join(' · ') + '</div>' : '';
    var head = '<div class="mg-top"><div><div class="mg-title">📊 Households</div><div class="mg-muted">'
      + (multi ? 'every copy' : esc(env === 'live' ? 'the family’s copy' : env + ' copy')) + ' · ' + (S.rows.length - nDel - nOld) + ' household' + (S.rows.length - nDel - nOld === 1 ? '' : 's')
      + (multi ? ' (' + copyCounts() + ')' : '') + (nDel ? ' \u00b7 ' + nDel + ' deleted' : '') + (nOld ? ' \u00b7 ' + nOld + ' moved (old copy)' : '')
      + (!S.meter ? '' : multi ? ' · AI allowance $' + S.meter.defaults.cap + '/month ($' + S.meter.defaults.firstMonth + ' the first) on the test copy and the beta; '
            + (famCap() != null ? 'the family’s $' + famCap() + '/month' : 'the family’s is counted, not capped')
          : ' · AI ' + (S.meter.capped ? 'allowance ' + capWords(thisProject()) : 'counted, not capped')) + '</div>' + others + '</div>'
      + '<div class="mg-tools"><input id="mgSearch" type="search" placeholder="Search name, identifier or e-mail" value="' + escA(S.q) + '" oninput="mknManage.search(this.value)">'
      + (nDel + nOld ? '<label class="mg-hidegone"><input type="checkbox" id="mgHideGone"' + (S.hideGone ? ' checked' : '') + ' onchange="mknManage.hideGone(this.checked)"> Hide '
          + (nDel && nOld ? 'deleted and moved' : nDel ? 'deleted' : 'moved') + ' (' + (nDel + nOld) + ')</label>' : '')
      + '<button type="button" class="mg-btn" onclick="mknManage.csv()">⬇ CSV</button>'
      + '<button type="button" class="mg-btn" onclick="mknManage.reload()">↻</button></div></div>';
    if (S.loadError) head += '<div class="mg-note" id="mgLoadError">The households could not be read from the database: ' + esc(S.loadError)
      + esc(refusedHint(S.loadError, ' \u2014 this copy\u2019s database rules need publishing: ⚙️ → 🏠 My household → 👥 Family Access → 🔧 Show Firestore security rules → Copy → Firebase → Publish, then ↻.')) + '</div>';
    // v38.93 — (the v38.22 "📦 Bring the family app's allowances and AI history here" button is gone: it was used on the
    // move day, 20 Oct, and has no purpose since — Tony, 26 Oct. The Worker's owner-only copy-from stays, unused.)
    // v37.96 — Tony (security audit, "b"): newcomers by invitation only, per copy.
    // v38.47 — the button said the OTHER state ("🔒 Invitation only" while it was open), and the community copy was
    // switched to invitation only by mistake on 15 Oct: a tester then could not get in at all. Now the state is
    // shown with its sign, and the button says it CHANGES it, and what newcomers will meet.
    if (S.founding !== null) head += '<div class="mg-muted" id="mgFounding" style="margin:6px 0 2px;">New households in this copy: <b>'
      + (S.founding ? '🔓 anyone who signs in may start one' : '🔒 by invitation only — newcomers without an invitation cannot get in') + '</b> '
      + '<button type="button" class="mg-btn" id="mgFoundingBtn" style="min-height:28px;padding:3px 10px;" onclick="mknManage.setFounding(' + (S.founding ? 'false' : 'true') + ')">'
      + (S.founding ? 'Change to: invitation only' : 'Change to: anyone may start one') + '</button></div>';
    if (S.meterError) head += '<div class="mg-note">AI spending could not be read: ' + esc(S.meterError)
      + (/METER_DB/.test(S.meterError) ? ' — the server’s spending database is not set up yet.' : S.loadError ? '' : esc(refusedHint(S.meterError, ''))) + '</div>';   // v39.21 — said once
    var nc = newCount();
    // v37.73 — the notes are read in the family app only (Tony: never in the beta's).
    var inbox = typeof feedbackInboxHere !== 'function' || feedbackInboxHere();
    if (!inbox && S.tab !== 'invites') S.tab = 'households';   // v39.61 — the invitation requests' tab in every copy
    var invN = invNew();
    var invTab = '<button type="button" role="tab" aria-selected="' + (S.tab === 'invites') + '" class="mg-tab' + (S.tab === 'invites' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'invites\')">✉️ Beta invitation requests' + (invN ? ' <span class="mg-badge">' + invN + '</span>' : '') + '</button>';
    var tabs = !inbox ? '<div class="mg-tabs" role="tablist">'
      + '<button type="button" role="tab" aria-selected="' + (S.tab === 'households') + '" class="mg-tab' + (S.tab === 'households' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'households\')">🏠 Households</button>'
      + invTab + '</div>' : '<div class="mg-tabs" role="tablist">'
      + '<button type="button" role="tab" aria-selected="' + (S.tab === 'households') + '" class="mg-tab' + (S.tab === 'households' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'households\')">🏠 Households</button>'
      + '<button type="button" role="tab" aria-selected="' + (S.tab === 'feedback') + '" class="mg-tab' + (S.tab === 'feedback' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'feedback\')">💬 Feedback' + (nc ? ' <span class="mg-badge">' + nc + '</span>' : '') + '</button>'
      + invTab
      // v38.15 — what the testers' apps report by themselves (Worker v69).
      + '<button type="button" role="tab" aria-selected="' + (S.tab === 'errors') + '" class="mg-tab' + (S.tab === 'errors' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'errors\')">⚠️ Errors' + (errNew() ? ' <span class="mg-badge">' + errNew() + '</span>' : '') + '</button>'
      + '<button type="button" role="tab" aria-selected="' + (S.tab === 'use') + '" class="mg-tab' + (S.tab === 'use' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'use\')">📈 Use</button>'
      + '<button type="button" role="tab" aria-selected="' + (S.tab === 'survey') + '" class="mg-tab' + (S.tab === 'survey' ? ' mg-on' : '') + '" onclick="mknManage.tabTo(\'survey\')">📝 Beta question</button></div>';
    if (S.tab === 'feedback') { body.innerHTML = tabs + notesHtml(); return; }
    if (S.tab === 'invites') { body.innerHTML = tabs + invitesHtml(); return; }   // v39.61
    if (S.tab === 'errors') { body.innerHTML = tabs + errorsHtml(); return; }
    if (S.tab === 'use') { body.innerHTML = tabs + (S.loading ? '<div class="mg-empty">⏳ Reading every household…</div>' : useHtml()); return; }
    if (S.tab === 'survey') { body.innerHTML = tabs + surveyHtml(); return; }
    head = tabs + head;
    if (S.loading) { body.innerHTML = head + '<div class="mg-empty">⏳ Reading every household…</div>'; return; }
    var list = sorted();
    var months = (S.meter && S.meter.months) || [];
    // v38.84 — Tony's iPhone: ten columns at least 900 px wide, four of them on the screen, addresses broken letter by letter.
    // v39.88 — one line per household (Tony: "a compressed table of 1 line per household"); on a phone, Household, Owner
    // and the two columns the sort is about (PHONE_COLS). A tap opens the line; ⊞ Expand all opens every one.
    var sortOpts = [['month:-1', 'AI spent this month'], ['seen:-1', 'Last active'], ['name:1', 'Household (A–Z)'], ['members:-1', 'Members'], ['recipes:-1', 'Recipes'],
                    ['setup:1', 'Setup (stopped earliest first)']]   // v40.73
      .concat(multi ? [['copy:1', 'Copy']] : []).concat([['owner:1', 'Owner (A–Z)'], ['links:-1', 'Linked with'], ['referred:-1', 'Shared the app'], ['cap:-1', 'AI cap']]);
    var sortNow = S.sort + ':' + S.dir;
    var sortBar = '<div class="mg-sortbar"><label>Sort by <select id="mgSortBy" onchange="mknManage.sortTo(this.value)">'
      + (sortOpts.some(function (o) { return o[0] === sortNow; }) ? '' : '<option value="' + escA(sortNow) + '" selected>—</option>')
      + sortOpts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sortNow ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('')
      + '</select></label>'
      + '<button type="button" class="mg-btn mg-xall" id="mgExpandAll" aria-pressed="' + S.allLines + '" onclick="mknManage.expandAll(' + !S.allLines + ')">'
      + (S.allLines ? '⊟ Collapse all' : '⊞ Expand all') + '</button></div>';
    var cols = multi ? 12 : 11, phoneSet = PHONE_COLS[S.sort] ? S.sort : 'month';
    var beforeLabel = months.length ? 'AI in ' + months.slice(1).map(mon).reverse().join(' · ') : 'AI before';   // v39.17
    var span = phoneNow() ? 2 + PHONE_COLS[phoneSet].length : cols;
    var table = sortBar + '<div class="mg-scroll mg-hhwrap"><table class="mg-table mg-hh mg-s-' + phoneSet + '"><thead><tr>'
      + th('name', 'Household') + (multi ? th('copy', 'Copy') : '') + th('owner', 'Owner') + th('members', 'Members') + th('recipes', 'Recipes') + th('setup', 'Setup') + th('month', 'AI this month')
      + th('cap', 'AI cap') + '<th data-col="before"><span class="mg-thx">' + esc(beforeLabel) + '</span></th>'
      + th('links', 'Linked with') + th('referred', 'Shared the app') + th('seen', 'Last active') + '</tr></thead><tbody>'
      + (list.length ? list.map(function (r) { return lineHtml(r, multi) + (lineOpen(r.key) ? lineMoreHtml(r, multi, span, beforeLabel) : ''); }).join('')
          : '<tr><td colspan="' + span + '" class="mg-empty">No household matches.</td></tr>')
      + '</tbody></table></div>';
    body.innerHTML = head + table + panelHtml();
  }
  // v37.72 — who deleted it, how, and when.
  function deletedText(d) {
    var who = d.by ? ' (' + d.by + ')' : '';
    return (d.how === 'account' ? 'Deleted with its owner\u2019s account' + who : d.how === 'admin' ? 'Deleted by you' + who : 'Deleted by its owner' + who)
      + ' \u00b7 ' + new Date(d.at).toLocaleDateString();
  }
  function leftHtml(r) {
    return (r.left || []).length ? '<div class="mg-h">Left</div>' + r.left.map(function (x) {
      return '<div class="mg-li"><span class="mg-email">' + esc(x.email || 'someone (address removed after six months)') + '</span> <span class="mg-muted">deleted their account \u00b7 '
        + new Date(x.at || 0).toLocaleDateString() + '</span></div>'; }).join('') : '';
  }
  function copyCounts() {
    var n = {};
    S.rows.forEach(function (r) { if (!r.deleted && !r.movedOld) n[r.copy] = (n[r.copy] || 0) + 1; });
    return Object.keys(n).sort().map(function (c) { return n[c] + ' ' + c; }).join(', ');
  }
  function openRow() { return S.rows.filter(function (x) { return x.key === S.open; })[0]; }
  // v38.22 — Tony's household keeps what the family app had once it lives in the
  // community copy, where these are off for everyone else: switched on for ONE
  // household by the owner (rules: only the app's owner writes `features`).
  // v39.17 — Tony: "What does it mean and what happens if I check it?" — said in the label: the household's ✉️ Email then
  // sends from each member's own Gmail (Google asks once for permission; this copy's Gmail Setup), instead of 📨 Send.
  var EXTRAS = [['gmail', '📧 E-mail recipes from their own Gmail', 'Their ✉️ Email then sends from each member’s own Gmail account (Google asks each of them once for permission, and the e-mail is in their Gmail’s Sent) instead of the app’s 📨 Send. Leave it off: 📨 Send needs nothing from them.'],
                ['whatsapp', '💬 WhatsApp groups (search the household’s chats)', '']];
  function extrasHtml(r) {
    if (r.remote || r.deleted) return '';
    var f = r.features || {};
    return '<div class="mg-h">Extras for this household</div><div class="mg-muted">On here even where this copy has them off for everyone.</div>'
      + EXTRAS.map(function (x) {
          var copyOn = window.APP_CONFIG && APP_CONFIG.features && APP_CONFIG.features[x[0]] === true;
          return '<label class="mg-li" style="display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;"><input type="checkbox" data-extra="' + x[0] + '"'
            + (f[x[0]] === true || copyOn ? ' checked' : '') + (copyOn ? ' disabled title="On for everyone in this copy"' : '')
            + ' onchange="mknManage.setExtra(\'' + x[0] + '\', this.checked)"> ' + esc(x[1]) + (copyOn ? ' <span class="mg-muted">(on for everyone here)</span>' : '')
            + (x[2] ? '<span class="mg-muted" style="flex-basis:100%;margin-inline-start:24px;">' + esc(x[2]) + '</span>' : '') + '</label>';
        }).join('');
  }
  function panelHtml() {
    var r = openRow();
    if (!r) return '';
    var url = r.remote ? copyUrl(r.project) : '';
    return '<div class="mg-panel" role="region" aria-label="Household details">'
      + '<div class="mg-ptop"><div><div class="mg-title" dir="auto">' + esc(r.name) + '</div><div class="mg-muted">' + (r.code ? copyable(r.code, 'mg-code') : 'no identifier yet')
      + ' · founded ' + (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '—') + (r.referredBy ? ' · came through ' + esc(r.referredBy) : '')
      + (r.remote && !r.deleted ? ' · <span class="mg-copy">' + esc(r.copy) + '</span> as of ' + ago(r.reportAt) : r.remote ? ' · <span class="mg-copy">' + esc(r.copy) + '</span>' : '') + '</div></div>'
      + '<button type="button" class="mg-btn" onclick="mknManage.show(null)" aria-label="Close the details">✕</button></div>'
      + (r.deleted ? '<div class="mg-note mg-gone">\u{1F5D1} ' + esc(deletedText(r.deleted)) + '. Its recipes and photos are gone; this is what was known about it then.</div>' : '')
      + (r.deleted ? '' : '<div class="mg-h">AI allowance</div>')
      + (r.deleted ? '' : r.cap == null && !r.capped ? '<div class="mg-muted">' + (r.remote ? 'The ' + esc(r.copy) + ' copy’s' : 'This copy’s') + ' AI is counted, not capped.</div>'
        : '<div class="mg-caprow">' + barHtml(r) + '<input id="mgCap" type="number" min="0" max="1000" step="0.5" value="' + (r.cap == null ? '' : r.cap) + '" aria-label="Monthly allowance in dollars">'
          + '<button type="button" class="mg-btn mg-primary" onclick="mknManage.saveCap()">Save</button>'
          + '<button type="button" class="mg-btn" onclick="mknManage.saveCap(0)" title="Stops its AI; nothing else is affected">Pause AI</button>'
          + (r.capSet ? '<button type="button" class="mg-btn" onclick="mknManage.saveCap(null)">Back to the default</button>' : '') + '</div>')
      + (r.months.length ? '<div class="mg-muted" style="margin-top:4px;">' + r.months.map(function (m) { return mon(m.month) + ': ' + money(m.usd) + ' (' + m.calls + ' calls)'; }).join(' · ') + '</div>' : '')
      + '<div class="mg-h">' + (r.deleted ? 'Members when it was deleted' : 'Members') + '</div>'
      + r.members.sort(function (a, b) { return roleRank(a.role) - roleRank(b.role); })
          .map(function (m) { return '<div class="mg-li">' + copyable(m.email, 'mg-email') + (m.email && !r.deleted ? ' ' + '<button type="button" class="mg-btn mg-pwbtn" title="E-mails them a link to choose a new password themselves \u2014 you never see it" onclick="event.stopPropagation();mknManage.resetPw(' + jsA(r.key) + ',' + jsA(m.email) + ')">\u{1F511} Reset password</button>' : '') + ' <span class="mg-muted">' + esc(m.role) + ' · last opened ' + ago(m.lastSeen)
            // v37.83 — the record that they agreed to the terms (Tony).
            + ' · ' + (m.termsAt ? '\u{1F4DD} agreed to the terms' + (m.termsVersion ? ' (v' + esc(m.termsVersion) + ')' : '') + ' ' + new Date(m.termsAt).toLocaleDateString() : '<span class="mg-noterms">not yet agreed to the terms</span>')
            + '</span></div>'; }).join('')
      + leftHtml(r)
      + extrasHtml(r)
      + '<div class="mg-h">Linked with</div>' + (r.links.length ? r.links.map(function (l) { return '<div class="mg-li">' + esc(l.name) + ' <span class="mg-muted">' + esc(l.code) + '</span></div>'; }).join('') : '<div class="mg-muted">Nobody yet.</div>')
      + ((r.asked.length || r.asking.length) ? '<div class="mg-h">Requests waiting</div>'
          + r.asked.map(function (a) { return '<div class="mg-li">from ' + esc(a.from) + ' <span class="mg-muted">' + esc(a.code) + '</span></div>'; }).join('')
          + r.asking.map(function (a) { return '<div class="mg-li">to ' + esc(a.to) + '</div>'; }).join('') : '')
      + usePanelHtml(r)
      + '<div class="mg-h">Shared the app</div><div>' + (r.referred ? r.referred + ' new household' + (r.referred === 1 ? '' : 's') + ' came through its ✉️ share link' : '<span class="mg-muted">No new households through its link yet.</span>') + '</div>'
      + '<div class="mg-h">Your notes</div><textarea id="mgNote" rows="3" dir="auto" placeholder="Only you see these.">' + esc(r.note) + '</textarea>'
      + '<div><button type="button" class="mg-btn" onclick="mknManage.saveNote()">Save the note</button></div>'
      + (r.deleted ? '' : '<div class="mg-h">Delete</div>')
      + (r.deleted ? '' : r.remote ? '<div class="mg-muted">It lives in the ' + esc(r.copy) + ' copy’s own database, so it is deleted there'
          + (url ? ': <a class="mg-link" href="' + escA(url) + '" target="_blank" rel="noopener">open the ' + esc(r.copy) + ' copy’s Households \u2197</a>' : '.') + '</div>'
       : mine(r) ? '<div class="mg-muted">This is the household you are in now. To delete it, use ⚙️ → 🏠 My household → 👥 Family Access → 🗑 Delete this household.</div>'
                 : '<button type="button" class="mg-btn mg-danger" id="mgDelete" onclick="mknManage.del()">🗑 Delete this household…</button>')
      + '</div>';
  }

  var CSS = '#manageOverlay{position:fixed;inset:0;z-index:1250;background:var(--cream);color:var(--ink);overflow:auto;font-family:"DM Sans","Heebo",sans-serif;}'
    // v40.43 — the whole width of the screen (Tony, 3 Dec 2026, on a 1920-px screen: "Please expand the viewable area of
    // the table to use the entire screen. I see no point in reducing the visibility while there is screen area to be
    // utilized." — it was held to 1280 px, and the table scrolled sideways between two empty margins).
    + '#manageOverlay .mg-wrap{max-width:none;margin:0;padding:16px;padding-top:calc(12px + var(--top-safe, env(safe-area-inset-top)));'
    + 'padding-left:calc(16px + env(safe-area-inset-left));padding-right:calc(16px + env(safe-area-inset-right));}'
    // v37.68 — the Close button was under the iPhone's clock and battery: below them, and it stays in reach when scrolling.
    + '#manageOverlay .mg-bar0{display:flex;justify-content:flex-end;position:sticky;top:0;z-index:5;padding-top:var(--top-safe, env(safe-area-inset-top));margin-top:calc(-1 * var(--top-safe, env(safe-area-inset-top)));background:var(--cream);}'
    + '.mg-top{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;justify-content:space-between;margin-bottom:12px;}'
    + '.mg-title{font:700 20px/1.2 "Playfair Display","Frank Ruhl Libre",serif;color:var(--heading);}'
    + '.mg-muted{color:var(--muted);font-size:12px;}.mg-code{font-family:ui-monospace,Menlo,Consolas,monospace;}'
    + '.mg-tools{display:flex;gap:6px;flex-wrap:wrap;}.mg-tools input{min-width:220px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--card-bg);color:var(--ink);font-size:14px;}'
    + '.mg-btn{padding:8px 12px;border:1px solid var(--border);border-radius:8px;background:var(--card-bg);color:var(--heading);cursor:pointer;font-size:13px;min-height:36px;}'
    + '.mg-primary{background:var(--terracotta-fill);color:#fff;border-color:transparent;}'
    + '.mg-danger{color:var(--danger);border-color:var(--danger);}'
    // v38.00 — Tony: the buttons here "are just painted on and do not behave like the buttons at the
    // top of the app". The app's own raised look: a lip below, lifted under the pointer, pressed down
    // when clicked; a ring for the keyboard; dimmed while it works.
    + '.mg-btn{box-shadow:0 3px 0 #c8c0b5,0 4px 5px rgba(0,0,0,.10);transform:translateY(0);transition:transform .08s ease,box-shadow .08s ease,background .12s ease;'
    + 'font-weight:600;-webkit-tap-highlight-color:transparent;user-select:none;}'
    + '.mg-btn:hover{background:var(--note-bg);box-shadow:0 3px 0 #c8c0b5,0 5px 8px rgba(0,0,0,.14);transform:translateY(-1px);}'
    + '.mg-btn:active{box-shadow:0 1px 0 #c8c0b5;transform:translateY(2px);}'
    + '.mg-btn.mg-primary{box-shadow:0 3px 0 #7a2b08,0 4px 5px rgba(0,0,0,.18);}'
    + '.mg-btn.mg-primary:hover{background:#c94410;box-shadow:0 3px 0 #7a2b08,0 5px 8px rgba(0,0,0,.24);}'
    + '.mg-btn.mg-primary:active{background:#a83a0c;box-shadow:0 1px 0 #7a2b08;}'
    + '.mg-btn.mg-danger{box-shadow:0 3px 0 #b3261e55,0 4px 5px rgba(0,0,0,.10);}'
    + '.mg-btn.mg-danger:hover{background:#fdecea;}.mg-btn.mg-danger:active{box-shadow:0 1px 0 #b3261e55;}'
    + '.mg-btn:focus-visible,.mg-tab:focus-visible,.mg-sort:focus-visible{outline:3px solid var(--terracotta);outline-offset:2px;}'
    + '.mg-btn:disabled{opacity:.55;cursor:wait;transform:none;box-shadow:0 1px 0 #c8c0b5;}'
    + ':root[data-theme="dark"] .mg-btn{box-shadow:0 3px 0 #0d0a08,0 4px 5px rgba(0,0,0,.35);}'
    + ':root[data-theme="dark"] .mg-btn:hover{background:#33291F;box-shadow:0 3px 0 #0d0a08,0 5px 8px rgba(0,0,0,.45);}'
    + ':root[data-theme="dark"] .mg-btn:active{box-shadow:0 1px 0 #0d0a08;}'
    + ':root[data-theme="dark"] .mg-btn.mg-danger:hover{background:#3A1F1C;}'
    + '@media (prefers-reduced-motion:reduce){.mg-btn,.mg-btn:hover,.mg-btn:active{transform:none;transition:none;}}'
    + '.mg-reply{margin-top:8px;padding:8px 10px;border-inline-start:3px solid var(--terracotta-fill);background:var(--note-bg);border-radius:6px;}'
    + '.mg-reply .mg-text{margin:4px 0 0;}.mg-read{color:var(--ok-text);font-weight:600;}'
    + '.mg-replybox{margin-top:10px;padding:10px;border:1px dashed var(--border);border-radius:8px;}'
    + '#mgReplyText{width:100%;box-sizing:border-box;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card-bg);color:var(--ink);margin:6px 0;font:inherit;font-size:14px;}'
    + '.mg-note{background:var(--note-bg);border-inline-start:3px solid var(--note-border);padding:8px 12px;margin-bottom:10px;font-size:13px;border-radius:6px;}'
    + '.mg-scroll{overflow-x:auto;border:1px solid var(--border);border-radius:10px;background:var(--card-bg);}'
    + '.mg-table{width:100%;min-width:900px;border-collapse:collapse;font-size:13px;}.mg-table th{text-align:start;background:var(--card-bg);position:sticky;top:0;border-bottom:1px solid var(--border);padding:0;white-space:nowrap;}'
    + '.mg-sort{all:unset;cursor:pointer;display:block;padding:9px 10px;font-weight:600;color:var(--heading);}'
    + '.mg-table td{padding:8px 10px;border-bottom:1px solid var(--border);vertical-align:top;}'
    + '.mg-row{cursor:pointer;}.mg-row:hover,.mg-open{background:var(--note-bg);}'
    + '.mg-name{font-weight:600;color:var(--heading);}.mg-email{word-break:break-all;}.mg-c{text-align:center;}.mg-num{white-space:nowrap;}'
    + '.mg-bar{height:6px;border-radius:3px;background:var(--border);margin-top:4px;min-width:90px;overflow:hidden;}.mg-bar>div{height:100%;}'
    + '.mg-empty{padding:24px;text-align:center;color:var(--muted);}'
    + '.mg-panel{margin-top:14px;border:1px solid var(--border);border-radius:10px;background:var(--card-bg);padding:14px 16px;}'
    + '.mg-ptop{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;}'
    + '.mg-h{font-size:11px;font-weight:700;letter-spacing:.8px;text-transform:uppercase;color:var(--muted);margin:14px 0 4px;}'
    + '.mg-noterms{color:var(--danger);}.mg-li{padding:3px 0;}.mg-caprow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}'
    + '.mg-caprow input{width:90px;padding:7px 8px;border:1px solid var(--border);border-radius:8px;background:var(--card-bg);color:var(--ink);}'
    + '.mg-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;border-bottom:1px solid var(--border);}'
    + '.mg-sortbar{margin:4px 0 10px;font-size:13px;color:var(--muted);}'
    + '.mg-sortbar select{margin-inline-start:6px;padding:6px 8px;border:1px solid var(--border);border-radius:8px;background:var(--card-bg);color:var(--ink);font-size:14px;}'
    // v38.84 — Tony's iPhone: the tabs ran off the screen and took the whole page sideways with them. On a phone: tabs
    // on two lines if they must, the search box as wide as there is room for.
    // v39.88 — the households: one line each (Tony), on a phone as well — Household, Owner and the sort's own two columns.
    + '.mg-sortbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;}'
    + '.mg-xall{min-height:32px;padding:4px 12px;font-size:13px;}'
    + '.mg-table.mg-hh td{padding:7px 8px;vertical-align:middle;}.mg-table.mg-hh .mg-sort{padding:9px 8px;}'
    // v40.43 — on a computer, a household's name, its owner's address and who it is linked with share the width the
    // other columns leave, and are cut short only when that is not enough (on Tony's 1920-px screen they were cut at
    // 200 px beside a third of the screen left empty). On a phone the widths are set below.
    + '.mg-1l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.mg-1l.mg-wide{max-width:200px;}'
    + '@media (min-width:701px){.mg-table.mg-hh td.mg-kname,.mg-table.mg-hh td.mg-kowner,.mg-table.mg-hh td[data-col="links"]{max-width:0;width:22%;}'
    +   '.mg-table.mg-hh .mg-1l.mg-wide{max-width:none;}}'
    + '.mg-ncell{display:flex;align-items:baseline;min-width:0;}.mg-ncell .mg-1l{flex:1 1 auto;min-width:0;}.mg-mark{flex:none;margin-inline-end:4px;}'
    + '.mg-chev{flex:none;width:28px;height:28px;margin:-6px 0 -6px -6px;padding:0;border:0;border-radius:6px;background:none;color:var(--muted);font-size:12px;cursor:pointer;line-height:28px;text-align:center;}'
    + '.mg-chev:hover,.mg-chev:focus-visible{background:var(--border);color:var(--ink);}'
    // v39.98 — an address or identifier that copies on a tap (as 🪪 on the main screen)
    + '.mg-cp{font:inherit;color:inherit;background:none;border:0;border-bottom:1px dotted currentColor;border-radius:0;padding:0;margin:0;cursor:copy;text-align:start;max-width:100%;}'
    + '.mg-cp:hover,.mg-cp:focus-visible{color:var(--terracotta);}.mg-cp .mg-cpdone{display:none;}'
    + '.mg-cp.mg-copied{border-bottom-color:transparent;}.mg-cp.mg-copied .mg-cpt{display:none;}.mg-cp.mg-copied .mg-cpdone{display:inline;color:var(--green);font-weight:600;white-space:nowrap;}'
    + '.mg-thx{display:block;padding:9px 10px;font-weight:600;color:var(--heading);}'
    + '.mg-row.mg-x{background:var(--note-bg);}.mg-row.mg-x td{border-bottom-color:transparent;}'
    + '.mg-more{cursor:pointer;}.mg-more>td{background:var(--note-bg);padding:4px 12px 12px 30px !important;}'
    + '.mg-xtop{margin-bottom:4px;}.mg-xtop .mg-name{word-break:break-word;}'
    // v40.43 — 300 px a column (240 before): an owner's address fits on one line beside its label
    + '.mg-xgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:4px 18px;margin-top:6px;}'
    + '.mg-xi{display:flex;gap:10px;align-items:baseline;min-width:0;}.mg-xl{flex:0 0 104px;color:var(--muted);font-size:12px;}'
    + '.mg-xv{flex:1;min-width:0;overflow-wrap:anywhere;}.mg-xv .mg-email{word-break:normal;}.mg-xbar .mg-bar{max-width:160px;min-width:60px;}'
    + '.mg-xfoot{margin-top:8px;}.mg-xfoot .mg-btn{min-height:30px;padding:4px 12px;font-size:13px;}'
    + '.mg-more.mg-deleted{opacity:.75;}.mg-more.mg-deleted .mg-name{text-decoration:line-through;}'
    + '.mg-row:focus-visible{outline:3px solid var(--terracotta);outline-offset:-3px;}'
    + '@media (max-width:700px){'
    +   '.mg-tab{padding:7px 10px;}'
    +   '.mg-top>div:first-child{min-width:0;}.mg-tools{width:100%;}.mg-tools input{flex:1;min-width:0;}.mg-tools .mg-hidegone input{flex:none;}'
    +   '.mg-table.mg-hh{min-width:0;table-layout:fixed;font-size:12.5px;}'
    +   '.mg-table.mg-hh th .mg-sort{padding:8px 6px;white-space:normal;line-height:1.2;}'
    +   '.mg-table.mg-hh td{padding:8px 6px;}'
    +   '.mg-table.mg-hh .mg-kname{width:33%;}.mg-table.mg-hh .mg-kowner{width:29%;}'
    +   '.mg-1l.mg-wide{max-width:none;}'
    +   '.mg-table.mg-hh .mg-email{word-break:normal;}'
    +   '.mg-more>td{padding:4px 10px 12px 10px !important;}'
    +   '.mg-hh [data-col]{display:none;}'
    +   Object.keys(PHONE_COLS).map(function (k) { return PHONE_COLS[k].map(function (c) { return '.mg-hh.mg-s-' + k + ' [data-col="' + c + '"]'; }).join(','); }).join(',')
    +   '{display:table-cell;}'
    + '}'
    + '.mg-tab{all:unset;cursor:pointer;padding:8px 14px;font-weight:600;color:var(--muted);border-bottom:3px solid transparent;border-radius:8px 8px 0 0;transition:background .12s ease,color .12s ease;}'
    + '.mg-tab:hover{background:var(--note-bg);color:var(--heading);}.mg-tab:active{background:var(--border);}'
    + '.mg-tab.mg-on{color:var(--heading);border-bottom-color:var(--terracotta-fill);}'
    + '.mg-sort:hover{background:var(--note-bg);}.mg-sort:active{background:var(--border);}'
    + '.mg-badge{display:inline-block;min-width:18px;padding:1px 6px;border-radius:9px;background:var(--terracotta-fill);color:#fff;font-size:11px;text-align:center;}'
    + '.mg-movedold{opacity:.55;}.mg-hidegone{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);white-space:nowrap;cursor:pointer;}.mg-tools .mg-hidegone input{min-width:0;width:auto;padding:0;margin:0;border:0;flex:none;}.mg-deleted{opacity:.62;}.mg-deleted .mg-name{text-decoration:line-through;}.mg-gone{color:var(--danger);font-size:12px;margin-top:2px;}'
    + '.mg-link{color:var(--terracotta);font-weight:600;text-decoration:none;}'
    + '.mg-copy{display:inline-block;padding:1px 7px;border-radius:9px;border:1px solid var(--border);font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.5px;}'
    + '.mg-card{border:1px solid var(--border);border-radius:10px;background:var(--card-bg);padding:12px 14px;margin-bottom:10px;}'
    + '.mg-card.mg-new{border-inline-start:4px solid var(--terracotta-fill);}'
    + '.mg-text{white-space:pre-wrap;margin:8px 0;font-size:14px;line-height:1.5;}'
    + '.mg-shot{max-height:160px;max-width:100%;border-radius:8px;border:1px solid var(--border);cursor:zoom-in;display:block;margin:6px 0;}'
    + '.mg-shot.mg-big{max-height:none;cursor:zoom-out;}'
    + '.mg-log{max-height:260px;overflow:auto;font-size:11px;background:var(--note-bg);padding:8px;border-radius:6px;white-space:pre-wrap;}'
    + '.mg-device{font-size:11px;word-break:break-all;margin-top:4px;}'
    + '.mg-err{max-height:160px;font-size:12px;margin:8px 0 4px;}'
    + '.mg-pick{float:inline-end;display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);cursor:pointer;margin-inline-start:10px;user-select:none;}'
    + '.mg-pick input{width:18px;height:18px;accent-color:var(--terracotta-fill);cursor:pointer;}'
    + '.mg-card.mg-picked{outline:2px solid var(--terracotta-fill);outline-offset:-1px;}'
    + '.mg-sep{width:1px;align-self:stretch;background:var(--border);margin:0 4px;}'
    + '.mg-svcopy{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;font-size:13px;}'
    + '.mg-svrow{display:flex;align-items:center;gap:8px;margin:4px 0;font-size:13px;}.mg-svlab{flex:0 0 46%;}'
    + '.mg-svbar{flex:1;min-width:60px;margin-top:0;}.mg-svword{border-top:1px solid var(--border);padding:6px 0;}'
    + '.mg-use{display:inline-block;margin:2px 10px 2px 0;}.mg-use b{color:var(--heading);}'
    // v40.73 — the setup path: each step a chip, the reached ones green, the ones passed without a count grey
    + '.mg-setup{display:flex;flex-wrap:wrap;align-items:center;gap:4px 2px;margin:4px 0 6px;}.mg-step{display:inline-block;padding:2px 8px;border-radius:10px;'
    + 'font-size:12px;border:1px solid var(--border);color:var(--muted);background:var(--card-bg);}.mg-step.mg-on{color:#1f6b3a;border-color:#9fd2ae;background:#ecf8ef;font-weight:600;}'
    + '.mg-step.mg-skip{opacity:.75;}.mg-arrow{color:var(--muted);font-size:11px;padding:0 2px;}'
    + '.mg-usemonth{margin:6px 0 10px;}'
    + '.mg-trend{min-width:0;}.mg-trend th,.mg-trend td{padding:5px 8px;}.mg-trend th.mg-c{text-align:center;}.mg-trk{min-width:150px;width:40%;}'
    + '.mg-trsub{font-weight:700;color:var(--heading);padding-top:10px !important;background:var(--note-bg);}'
    + '.mg-trsec{font-weight:700;color:var(--heading);padding-top:12px !important;border-top:2px solid var(--border);}'   /* v39.17 */
    + '.mg-pwbtn{font-size:11px !important;padding:2px 8px !important;min-height:0 !important;margin-top:3px;}'   /* v39.22 */
    + '.mg-usegrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px 20px;align-items:start;max-width:1100px;}'   /* v39.18 */
    + '.mg-col{min-width:0;}.mg-col>.mg-card{margin-top:0;}.mg-trend .mg-trk{width:auto;}.mg-trend td.mg-c,.mg-trend th.mg-c{width:72px;white-space:nowrap;}'   /* v39.19 */
    + '.mg-usetab .mg-trk{width:auto;min-width:0;}.mg-usetab td.mg-c,.mg-usetab th.mg-c{width:76px;white-space:nowrap;}'
    + 'a.mg-btn{text-decoration:none;display:inline-flex;align-items:center;}'
    + '#mgNote{width:100%;box-sizing:border-box;padding:8px;border:1px solid var(--border);border-radius:8px;background:var(--card-bg);color:var(--ink);margin-bottom:6px;font:inherit;}';

  function mine(r) { return !!(typeof _household !== 'undefined' && _household && _household.hid === r.hid); }
  // v37.61 — Tony: "As the Admin, I should be able to delete accounts from this
  // Households table. With a verification pop up of course." A household and
  // everything in it: marked first (the rules then let him read and remove its
  // content — and only its), then its recipes, photos, chats, settings, the
  // requests in it, its links (both halves), link requests, places kept by
  // e-mail, its members, and last the household with its identifier. The
  // people's SIGN-INS are Firebase's own list: removing those takes a server
  // key no page may hold, so he is taken to that list with their addresses.
  async function deleteHousehold(r, onStep) {
    var db = window._fbDb, n = 0, ref = db.collection('households').doc(r.hid);
    async function inBatches(refs) {
      for (var i = 0; i < refs.length; i += 400) {
        var b = db.batch(); refs.slice(i, i + 400).forEach(function (x) { b.delete(x); });
        await b.commit(); n += Math.min(400, refs.length - i);
      }
    }
    async function refsOf(q) { var out = []; (await q.get()).forEach(function (d) { out.push(d.ref); }); return out; }
    onStep('Marking it for deletion…');
    await ref.update({ deleting: true });
    var kinds = ['recipes', 'photos', 'chats', 'state', 'requests', 'requestLog', 'talk', 'talkIds'];   // v37.80 — and its request history; v38.78 — its own chat
    for (var k = 0; k < kinds.length; k++) {
      onStep('Deleting its ' + kinds[k] + '…');
      await inBatches(await refsOf(ref.collection(kinds[k])));
    }
    onStep('Removing its links and requests…');
    var links = await refsOf(ref.collection('links')), other = [];
    links.forEach(function (l) { other.push(db.collection('households').doc(l.id).collection('links').doc(r.hid)); });
    await inBatches(links.concat(other));
    await inBatches((await refsOf(db.collection('linkRequests').where('from', '==', r.hid)))
      .concat(await refsOf(db.collection('linkRequests').where('to', '==', r.hid))));
    await inBatches(await refsOf(db.collection('pending').where('hid', '==', r.hid)));
    onStep('Removing its members…');
    await inBatches(await refsOf(ref.collection('members')));
    var last = db.batch();
    last.delete(ref);
    if (r.code) last.delete(db.collection('codes').doc(r.code));
    await last.commit(); n += r.code ? 2 : 1;
    return n;
  }

  var api = window.mknManage = {
    // v37.96 — newcomers by invitation only (or not), in this copy.
    setFounding: async function (open) {
      if (!(await fresh())) return false;   // v38.23
      try { await hhSetFoundingOpen(!!open); S.founding = !!open; render(); toast(open ? 'Anyone who signs in may start a household here.' : 'New households here: by invitation only.'); return true; }
      catch (e) { toast('Could not change it: ' + ((e && e.message) || e) + (/permission/i.test(String(e && e.message)) ? ' — publish this copy\u2019s database rules first.' : ''), 8000); return false; }
    },
    open: async function () {
      if (typeof isAppOwner === 'function' && !isAppOwner()) { toast('Only the app’s owner can open this.'); return false; }
      if (!document.getElementById('mgCss')) { var st = document.createElement('style'); st.id = 'mgCss'; st.textContent = CSS; document.head.appendChild(st); }
      var ov = document.getElementById('manageOverlay');
      if (!ov) {
        ov = document.createElement('div'); ov.id = 'manageOverlay'; ov.setAttribute('data-no-i18n', '');
        ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Households');
        ov.innerHTML = '<div class="mg-wrap"><div class="mg-bar0"><button type="button" class="mg-btn" onclick="mknManage.close()" aria-label="Close">✕ Close</button></div><div class="mg-body"></div></div>';
        document.body.appendChild(ov);
        ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') api.close(); });
      }
      // v38.10 — a read overtaken by a newer one changes nothing at all: not the page, not the dot
      // (CI: a late one re-counted the ⚙️ dot from notes since marked done, and hid it).
      // v39.61 — and elsewhere too, for the ✉️ Beta invitation requests' count (this copy's own)
      loadNotes().then(function (fresh) { if (fresh === false) return; render(); syncDot(); });
      if (typeof feedbackInboxHere !== 'function' || feedbackInboxHere()) loadErrors().then(function (fresh) { if (fresh !== false) render(); });   // v38.15 — the ⚠️ count
      return api.reload();
    },
    tabTo: function (t) { S.tab = t; render(); if (t === 'feedback' && !S.notes) loadNotes().then(function (fresh) { if (fresh !== false) render(); });
      if (t === 'invites') (S.notes ? Promise.resolve(true) : loadNotes()).then(function (fresh) { if (fresh === false) return; render(); return loadInvited().then(function (ok) { if (ok) render(); }); });   // v39.61
      if (t === 'invites' && typeof window.autoInviteRead === 'function')   // v40.95 — on or off, for the line at the top
        window.autoInviteRead().then(function (d) { if (d) { S.autoInv = d; if (S.tab === 'invites') render(); } }, function () {});
      if (t === 'errors' && !S.errors) loadErrors().then(function (fresh) { if (fresh !== false) render(); });
      if (t === 'survey') loadSurvey().then(render);
      if (t === 'use' && !S.trends && !S.trendsLoading) { S.trendsLoading = true; render(); loadTrends().then(function () { S.trendsLoading = false; render(); }); } },   // v38.30
    trendsCsv: async function () {
      var text = trendsCsvText();
      if (!text) return false;
      try { await navigator.clipboard.writeText(text); toast('📋 Copied — paste it into a spreadsheet.', 5000); return true; }
      catch (e) { showServiceError('Could not copy it: ' + ((e && e.message) || e)); return false; }
    },
    // v38.18 — 📝 the end-of-beta question: preview, send (per copy), stop, copy.
    surveyReload: function () { S.survey = null; render(); return loadSurvey().then(render); },
    surveyPreview: function () { return typeof openSurveyWindow === 'function' ? openSurveyWindow({ preview: true }) : null; },
    surveySend: async function (project) {
      var copy = COPY_NAME[project] || project;
      if (await askConfirm({ icon: '📤', title: 'Send the end-of-beta question?',
          message: 'Each of the ' + copy + '’s testers is asked once, the next time they open the app. You can stop asking at any time.',
          okLabel: 'Send it', cancelLabel: 'Not yet' }) !== true) return false;
      try { await meterSet('survey-open', '', { project: project, survey: SURVEY_ID }); }
      catch (e) { showServiceError('Could not send it: ' + e.message); return false; }
      toast('📤 Sent — the ' + copy + '’s testers are asked the next time they open the app.', 6000);
      await loadSurvey(); render(); return true;
    },
    surveyClose: async function (project) {
      try { await meterSet('survey-close', '', { project: project, survey: SURVEY_ID }); }
      catch (e) { showServiceError('Could not stop it: ' + e.message); return false; }
      toast('■ Nobody more is asked.'); await loadSurvey(); render(); return true;
    },
    surveyCopy: function () {
      var list = surveyAnswers(); if (!list.length) return 0;
      if (typeof fbProbeCopy === 'function') fbProbeCopy(surveyText(list), list.length + ' answer' + (list.length === 1 ? '' : 's'));
      return list.length;
    },
    _survey: loadSurvey,
    // v38.15 — the testers' apps' own reports (Worker v69).
    errFilter: function (f) { S.errFilter = f; render(); },
    errReload: function () { S.errors = null; render(); return loadErrors().then(function (fresh) { if (fresh !== false) render(); }); },
    errMark: async function (id, status) {
      var x = errBy(id); if (!x) return false;
      try { await meterSet('error-status', '', { id: x.id, status: status }); }
      catch (e) { showServiceError('Could not mark the error: ' + e.message); return false; }
      x.status = status; render(); return true;
    },
    errDel: async function (id) {
      var x = errBy(id); if (!x) return false;
      if (await askConfirm({ icon: '🗑', title: 'Remove this error report?', message: 'If it happens again, it comes back.', okLabel: 'Remove', danger: true }) !== true) return false;
      try { await meterSet('error-delete', '', { id: x.id }); }
      catch (e) { showServiceError('Could not remove it: ' + e.message); return false; }
      S.errors = (S.errors || []).filter(function (y) { return y !== x; }); render(); return true;
    },
    errCopy: function (id) { var x = errBy(id); if (x && typeof fbProbeCopy === 'function') fbProbeCopy(errText(x), 'The error report'); },
    // v38.88 — tick error reports, then 🗑 Delete selected
    errPick: function (id, on) { if (on) S.errPicked[id] = true; else delete S.errPicked[id]; render(); return pickedErrors().length; },
    errPickAll: function (on) {
      S.errPicked = {};
      if (on) (S.errors || []).filter(function (x) { return S.errFilter === 'all' || x.status !== 'done'; }).forEach(function (x) { S.errPicked[x.id] = true; });
      render(); return pickedErrors().length;
    },
    // v38.89 — the ticked error reports marked done (or back to not done) at once; the ticks go, the list follows its filter
    errMarkPicked: async function (status) {
      var list = pickedErrors(), n = list.length;
      if (!n || S.deleting || ['new', 'done'].indexOf(status) === -1) return false;
      S.deleting = true; render();
      var done = [], err = null;
      try { done = await deleteBatch('errors-status', 'error-status', list.map(function (x) { return x.id; }), { status: status }); }
      catch (e) { err = e; done = e.gone || []; }
      S.deleting = false;
      list.forEach(function (x) { if (done.indexOf(x.id) !== -1) { x.status = status; delete S.errPicked[x.id]; } });
      render();
      if (err) { showServiceError((done.length ? done.length + ' of ' + n + ' were marked; the rest could not be: ' : 'Could not mark them: ') + err.message); return done.length; }
      toast((status === 'done' ? '✅ ' : '↩ ') + n + ' error report' + (n === 1 ? '' : 's') + (status === 'done' ? ' marked done' : ' marked not done'), 5000);
      return done.length;
    },
    errDelPicked: async function () {
      var list = pickedErrors(), n = list.length;
      if (!n || S.deleting) return false;
      if (await askConfirm({ icon: '🗑', title: 'Delete ' + n + ' error report' + (n === 1 ? '' : 's') + '?', message: 'If one of them happens again, it comes back.',
        okLabel: 'Delete ' + n, danger: true }) !== true) return false;
      S.deleting = true; render();
      var gone = [], err = null;
      try { gone = await deleteBatch('errors-delete', 'error-delete', list.map(function (x) { return x.id; })); }
      catch (e) { err = e; gone = e.gone || []; }
      S.deleting = false;
      var g = {}; gone.forEach(function (id) { g[id] = true; delete S.errPicked[id]; });
      S.errors = (S.errors || []).filter(function (x) { return !g[x.id]; });
      render();
      if (err) { showServiceError((gone.length ? gone.length + ' of ' + n + ' were deleted; the rest could not be: ' : 'Could not delete them: ') + err.message); return gone.length; }
      toast('🗑 ' + n + ' error report' + (n === 1 ? '' : 's') + ' deleted', 5000);
      return gone.length;
    },
    errCopyAll: function () {
      var list = (S.errors || []).filter(function (x) { return S.errFilter === 'all' || x.status !== 'done'; });
      if (list.length && typeof fbProbeCopy === 'function') fbProbeCopy(list.map(errText).join('\n\n'), list.length + ' error report' + (list.length === 1 ? '' : 's'));
      return list.length;
    },
    useCopy: function (c) { S.useCopy = c; render(); },
    _errors: loadErrors,
    noteFilter: function (f) { S.noteFilter = f; render(); },
    invFilter: function (f) { S.invFilter = f === 'all' ? 'all' : 'open'; render(); },   // v39.61
    // v40.94 — ✉️ Invite the chosen: the ticks change the bar in place (no redraw under the finger)
    invPick: function (key, on) {
      if (on) S.invPicked[key] = true; else delete S.invPicked[key];
      var shown = invAsks().filter(function (n) { return (S.invFilter === 'all' || n.status !== 'done') && invPickable(n); });
      var n = invPickedList().length, b = document.getElementById('mgInvSend'), a = document.getElementById('mgInvAll');
      if (b) { b.disabled = !n || S.invSending; b.textContent = '✉️ Invite the chosen' + (n ? ' (' + n + ')' : ''); }
      if (a) a.checked = shown.length > 0 && shown.every(function (x) { return S.invPicked[x.key]; });
      return n;
    },
    invPickAll: function (on) {
      invAsks().forEach(function (n) { if ((S.invFilter === 'all' || n.status !== 'done') && invPickable(n)) { if (on) S.invPicked[n.key] = true; else delete S.invPicked[n.key]; } });
      render(); return invPickedList().length;
    },
    invSendChosen: async function () {
      var list = invPickedList();
      if (!list.length || S.invSending || typeof window.inviteSendChosen !== 'function') return null;
      S.invSending = true; S.invSay = ''; render();
      var say = function (html) { S.invSay = html; var el = document.getElementById('mgInvSay'); if (el) el.innerHTML = html; };
      var r = null;
      try { r = await window.inviteSendChosen(list.map(function (n) { return { email: n.email, lang: invLang(n) }; }), say); }
      finally {
        S.invSending = false;
        // the ones sent are done (inviteAsksSent) — their ticks go; the ones not sent stay ticked, to try again
        list.forEach(function (n) { if (!r || (r.left || []).indexOf(n.email) === -1) delete S.invPicked[n.key]; });
        render();
      }
      return r;
    },
    // v38.16 — tick notes, then 📋 Copy reports: everything about each, as one text.
    pick: function (key, on) { if (on) S.picked[key] = true; else delete S.picked[key]; render(); return pickedNotes().length; },
    pickAll: function (on) { S.picked = {}; if (on) shownNotes().forEach(function (n) { S.picked[n.key] = true; }); render(); return pickedNotes().length; },
    copyReports: function () {
      var list = pickedNotes();
      if (!list.length) { toast('Tick the notes to copy first.'); return 0; }
      var text = reportsText(list), kb = Math.round(text.length / 1024);
      var done = function () { toast('\u{1F4CB} ' + list.length + ' report' + (list.length === 1 ? '' : 's') + ' copied (' + kb + ' KB) \u2014 paste them into the chat', 7000); };
      try { navigator.clipboard.writeText(text).then(done, function () { showServiceError('The reports could not be copied by themselves \u2014 select this text and copy it:\n\n' + text); }); }
      catch (e) { showServiceError('The reports could not be copied by themselves \u2014 select this text and copy it:\n\n' + text); }
      return list.length;
    },
    _reportsText: function (keys) { return reportsText((S.notes || []).filter(function (n) { return keys.indexOf(n.key) !== -1; })); },
    mark: async function (key, status) {
      var n = noteBy(key); if (!n) return false;
      try {
        if (n.src === 'server') await meterSet('note-status', '', { id: n.id, status: status });
        else await window._fbDb.collection('feedback').doc(n.id).update({ status: status });
      } catch (e) { showServiceError('Could not mark the note: ' + e.message); return false; }
      n.status = status; render(); syncDot(); return true;
    },
    delNote: async function (key) {
      var n = noteBy(key); if (!n) return false;
      if (await askConfirm({ icon: '🗑', title: 'Remove this note?', message: 'It is gone for good.', okLabel: 'Remove', danger: true }) !== true) return false;
      try {
        if (n.src === 'server') await meterSet('note-delete', '', { id: n.id });
        else await window._fbDb.collection('feedback').doc(n.id).delete();
      } catch (e) { showServiceError('Could not remove the note: ' + e.message); return false; }
      S.notes = (S.notes || []).filter(function (x) { return x.key !== key; }); render(); syncDot(); return true;
    },
    // v39.11 — ✉️ Send invitation: Invite testers here, with the address in To; a request from another copy opens that
    // copy (a tester's invitation belongs to the copy it is for), the address after # so no server sees it.
    // v39.22 — 🔑 Reset password: this copy's account here (ownerSendPasswordReset); another copy's account in that copy's
    // own app (#resetpw=), whose sign-in service holds it.
    resetPw: function (key, email) {
      var r = S.rows.filter(function (x) { return x.key === key; })[0];
      if (!r || !email) return false;
      if (r.remote && r.project && r.project !== thisProject()) {
        var u = copyUrl(r.project).replace(/\?manage$/, '');
        if (!u) { toast('Reset it from the ' + copyOf(r.project) + ' copy\u2019s own 📊 Households \u2014 the account is there.', 7000); return false; }
        window.open(u + '#resetpw=' + encodeURIComponent(email), '_blank', 'noopener');
        return 'other';
      }
      return typeof ownerSendPasswordReset === 'function' ? ownerSendPasswordReset(email) : false;
    },
    inviteFor: function (key) {
      var n = noteBy(key); if (!n || !n.email) return false;
      var lang = isInviteAsk(n) ? invLang(n) : '';   // v39.61 — in the language the request asked for
      if (!n.project || n.project === thisProject()) return typeof openInviteTesters === 'function' ? openInviteTesters({ to: n.email, lang: lang }) : false;
      var u = copyUrl(n.project).replace(/\?manage$/, '');
      if (!u) { toast('Open ✉️ Invite testers in the ' + copyOf(n.project) + ' copy — the request came from there.'); return false; }
      window.open(u + '#invite=' + encodeURIComponent(n.email) + (lang ? '&lang=' + lang : ''), '_blank', 'noopener');
      return 'other';
    },
    copyLog: function (key) { var n = noteBy(key); if (n && typeof fbProbeCopy === 'function') fbProbeCopy(n.log, 'The log'); },
    // v38.89 — the ticked notes marked seen or done at once (Worker v89); notes in a copy's own database, one batch
    markPicked: async function (status) {
      var list = pickedNotes(), n = list.length;
      if (!n || S.deleting || ['new', 'seen', 'done'].indexOf(status) === -1) return false;
      S.deleting = true; render();
      var done = [], err = null;
      try {
        var server = list.filter(function (x) { return x.src === 'server'; }), local = list.filter(function (x) { return x.src !== 'server'; });
        var ids = await deleteBatch('notes-status', 'note-status', server.map(function (x) { return x.id; }), { status: status });
        done = server.filter(function (x) { return ids.indexOf(x.id) !== -1; });
        if (local.length) {
          var db = window._fbDb, b = db.batch();
          local.forEach(function (x) { b.update(db.collection('feedback').doc(x.id), { status: status }); });
          await b.commit();
          done = done.concat(local);
        }
      } catch (e) {
        err = e;
        if (e.gone) done = list.filter(function (x) { return x.src === 'server' && e.gone.indexOf(x.id) !== -1; });
      }
      S.deleting = false;
      done.forEach(function (x) { x.status = status; delete S.picked[x.key]; });
      render(); syncDot();
      if (err) { showServiceError((done.length ? done.length + ' of ' + n + ' were marked; the rest could not be: ' : 'Could not mark them: ') + err.message); return done.length; }
      toast((status === 'done' ? '✅ ' : '👀 ') + n + ' note' + (n === 1 ? '' : 's') + ' marked ' + status, 5000);
      return done.length;
    },
    // v38.88 — 🗑 Delete selected: the inbox's notes in batches (Worker v88), any left in this copy's database one batch
    delPicked: async function () {
      var list = pickedNotes(), n = list.length;
      if (!n || S.deleting) return false;
      if (await askConfirm({ icon: '🗑', title: 'Delete ' + n + ' note' + (n === 1 ? '' : 's') + '?', message: 'They are gone for good.',
        okLabel: 'Delete ' + n, danger: true }) !== true) return false;
      S.deleting = true; render();
      var gone = [], err = null;
      try {
        var server = list.filter(function (x) { return x.src === 'server'; }), local = list.filter(function (x) { return x.src !== 'server'; });
        var ids = await deleteBatch('notes-delete', 'note-delete', server.map(function (x) { return x.id; }));
        gone = server.filter(function (x) { return ids.indexOf(x.id) !== -1; });
        if (local.length) {
          var db = window._fbDb, b = db.batch();
          local.forEach(function (x) { b.delete(db.collection('feedback').doc(x.id)); });
          await b.commit();
          gone = gone.concat(local);
        }
      } catch (e) {
        err = e;
        if (e.gone) gone = list.filter(function (x) { return x.src === 'server' && e.gone.indexOf(x.id) !== -1; });
      }
      S.deleting = false;
      var g = {}; gone.forEach(function (x) { g[x.key] = true; delete S.picked[x.key]; });
      S.notes = (S.notes || []).filter(function (x) { return !g[x.key]; });
      render(); syncDot();
      if (err) { showServiceError((gone.length ? gone.length + ' of ' + n + ' were deleted; the rest could not be: ' : 'Could not delete them: ') + err.message); return gone.length; }
      toast('🗑 ' + n + ' note' + (n === 1 ? '' : 's') + ' deleted', 5000);
      return gone.length;
    },
    // v38.00 — 📲 Reply in app: the answer box under the note, then to their app (Worker v68).
    replyOpen: function (key) {
      var n = noteBy(key); if (!n || !canReplyInApp(n)) return false;
      if (S.replying !== key) S.replyDraft = '';
      S.replying = key; render();
      var t = document.getElementById('mgReplyText'); if (t) t.focus();
      return true;
    },
    replyDraft: function (v) { S.replyDraft = String(v || ''); },
    replyCancel: function () { S.replying = null; S.replyDraft = ''; render(); },
    replySend: async function (key) {
      var n = noteBy(key); if (!n || !canReplyInApp(n) || S.replySending) return false;
      var t = document.getElementById('mgReplyText'); if (t) S.replyDraft = t.value;
      var text = S.replyDraft.trim();
      if (!text) { toast('Write your answer first.'); if (t) t.focus(); return false; }
      S.replySending = true; render();
      var d;
      try {
        d = await meterSet('note-reply', '', { id: n.id, text: text });
        // an older Worker (before v68) does not know the answer, and says something else
        if (!d || !d.ok || !d.reply) throw new Error('the server did not keep it — it needs Worker v68 or newer');
      } catch (e) {
        S.replySending = false; render();
        showServiceError('Your answer could not be sent: ' + e.message + '\n\nIt is still in the box.');
        return false;
      }
      (S.replies[n.id] = S.replies[n.id] || []).push(d.reply);
      if (n.status === 'new') n.status = 'seen';
      S.replySending = false; S.replying = null; S.replyDraft = '';
      render(); syncDot();
      toast('📲 Sent — it comes up in their app the next time they open it.', 6000);
      return true;
    },
    _notes: loadNotes,
    close: function () { var ov = document.getElementById('manageOverlay'); if (ov) ov.remove(); S.open = null; _notesGen++; _errGen++; },
    reload: async function () {
      S.loading = true; S.trends = null; render();
      try { await load(); }
      catch (e) { S.loadError = String((e && e.message) || e); }
      S.loading = false; render();
      if (S.tab === 'use' && !S.trendsLoading) { S.trendsLoading = true; loadTrends().then(function () { S.trendsLoading = false; render(); }); }   // v38.30
      var s = document.getElementById('mgSearch'); if (s && !S.open) s.focus();
      return S.rows.length;
    },
    search: function (v) { S.q = v; render(); var s = document.getElementById('mgSearch'); if (s) { s.focus(); s.setSelectionRange(v.length, v.length); } },
    hideGone: function (on) { S.hideGone = !!on; try { localStorage.setItem(GONE_KEY, on ? '1' : '0'); } catch (e) {} render(); },
    sortBy: function (k) { if (S.sort === k) S.dir = -S.dir; else { S.sort = k; S.dir = (k === 'name' || k === 'owner') ? 1 : -1; } sortKeep(); render(); },
    // v38.84 — the phone's "Sort by" menu: a key and its direction at once ('month:-1')
    sortTo: function (v) { var p = String(v || '').split(':'); if (SORT_KEYS.indexOf(p[0]) === -1) return; S.sort = p[0]; S.dir = +p[1] < 0 ? -1 : 1; sortKeep(); render(); },
    // v39.88 — a tap on a line opens it (and closes the one open before); a tap on the open line opens its details.
    lineTap: function (k) {
      if (!k) return;
      if (lineOpen(k)) return mknManage.show(k);
      lineSet(k, true); render();   // v39.98 — also a line folded again after ⊞ Expand all
      var tr = document.querySelector('#manageOverlay .mg-row[data-key="' + String(k).replace(/["\\]/g, '') + '"]');
      if (tr && tr.focus) { try { tr.focus({ preventScroll: true }); } catch (e) {} }
    },
    expandAll: function (on) { S.allLines = !!on; S.lines = {}; S.closed = {}; render(); },
    // v39.98 — the ▾ beside a name: folds that household (or opens it), and stays where it is
    lineChev: function (k) {
      if (!k) return;
      lineSet(k, !lineOpen(k)); render();
      var b = document.querySelector('#manageOverlay .mg-row[data-key="' + String(k).replace(/["\\]/g, '') + '"] .mg-chev');
      if (b && b.focus) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    },
    // v39.98 — an address or an identifier, to the clipboard (where there is none: selected, to copy by hand)
    copyText: function (el) {
      var t = el && el.getAttribute('data-copy');
      if (!t) return Promise.resolve(false);
      var done = function (ok) {
        if (!ok) {
          // v40.04 — the window may have been drawn again while the clipboard was asked (its notes arriving): the text
          // on the screen NOW is selected — a range in the replaced button selects nothing (a failed check on the test copy).
          var cur = el.isConnected ? el : null;
          if (!cur) Array.prototype.some.call(document.querySelectorAll('#manageOverlay .mg-cp'), function (b) { return b.getAttribute('data-copy') === t && (cur = b); });
          cur = cur || el;
          cur.classList.remove('mg-copied'); cur.style.minWidth = '';   // the text itself, not a "Copied!" from a moment ago
          try { var rg = document.createRange(); rg.selectNodeContents(cur.querySelector('.mg-cpt') || cur); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); } catch (e) {}
          if (typeof toast === 'function') toast('It could not be copied by itself — it is selected: copy it now.', 5000);
          return false;
        }
        if (!el.classList.contains('mg-copied')) el.style.minWidth = el.getBoundingClientRect().width + 'px';   // the same size while it says so
        el.classList.add('mg-copied'); S.copied = { t: t, at: Date.now() }; clearTimeout(_copiedT);
        _copiedT = setTimeout(function () {
          S.copied = null;
          Array.prototype.forEach.call(document.querySelectorAll('#manageOverlay .mg-cp.mg-copied'), function (b) { b.classList.remove('mg-copied'); b.style.minWidth = ''; });
          el.classList.remove('mg-copied'); el.style.minWidth = '';
        }, 1800);
        return true;
      };
      try { return navigator.clipboard.writeText(t).then(function () { return done(true); }, function () { return done(false); }); }
      catch (e) { return Promise.resolve(done(false)); }
    },
    _sortKey: SORT_KEY, _phoneCols: PHONE_COLS,
    // after a Self Test run: the sort as kept on this device, every line closed
    _sortBack: function () { var k = sortSaved(); S.sort = k ? k.sort : 'month'; S.dir = k ? k.dir : -1; S.lines = {}; S.allLines = false; S.closed = {}; },
    show: function (hid) { S.open = (hid && S.open !== hid) ? hid : null; render();
      if (S.open) { var p = document.querySelector('#manageOverlay .mg-panel'); if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); } },
    setExtra: async function (name, on) {
      var r = openRow();
      if (!r || r.remote || EXTRAS.map(function (x) { return x[0]; }).indexOf(name) === -1) return false;
      var f = Object.assign({}, r.features || {});
      if (on) f[name] = true; else delete f[name];
      if (!(await fresh())) { render(); return false; }   // v38.23
      try { await window._fbDb.collection('households').doc(r.hid).update({ features: f }); }
      catch (e) { showServiceError('Could not change it: ' + ((e && e.message) || e)); render(); return false; }
      r.features = f;
      // v38.33 — Tony: Gmail on for the family, yet no 📧 Gmail Setup until a reload. The household open
      // here takes the change at once (the app reads a household's extras when it opens it).
      if (window._household && window._household.hid === r.hid) { window._hhFeatures = f; if (typeof applyFeatureFlags === 'function') applyFeatureFlags(); }
      toast(on ? '✅ On for ' + (r.name || 'this household') : 'Off for ' + (r.name || 'this household'));
      render();
      return true;
    },
    saveCap: async function (v) {
      var r = openRow();
      if (!r) return false;
      var cap = v !== undefined ? v : (document.getElementById('mgCap') || {}).value;
      if (cap !== null && cap !== '' && !(Number(cap) >= 0)) { toast('A number of dollars, please.'); return false; }
      try { await meterSet('set-cap', r.hid, { cap: (cap === null || cap === '') ? null : Number(cap), project: r.project || undefined }); }
      catch (e) { showServiceError('Could not change the allowance: ' + e.message); return false; }
      toast(cap === null ? 'Back to the default allowance' : Number(cap) === 0 ? '⏸ Its AI is paused' : '✅ Allowance set to $' + Number(cap).toFixed(2));
      await api.reload(); S.open = r.key; render();
      return true;
    },
    del: async function () {
      var r = openRow();
      if (!r || r.remote || r.deleted || mine(r)) return false;
      var who = r.members.map(function (m) { return m.email; }).filter(Boolean);
      var typed = await askConfirm({ icon: '🗑', title: 'Delete \u201c' + (r.name || r.code || 'this household') + '\u201d?',
        message: 'Everything in it goes, for everyone in it: its recipes, photos, chats and settings, its links with other households, and its '
          + who.length + ' member' + (who.length === 1 ? '' : 's') + (who.length ? ' (' + who.join(', ') + ')' : '') + '. This cannot be undone.\n\n'
          + 'Their sign-ins stay: next time they open the app they are asked to start a collection or join one.\n\nType the household\u2019s name to confirm.',
        input: '', placeholder: r.name || '', okLabel: 'Delete it', danger: true });
      if (typeof typed !== 'string') return false;
      if (!sameTypedName(typed, r.name || r.code)) { toast('The name did not match \u2014 nothing was deleted.', 6000); return false; }
      if (!(await fresh())) return false;   // v38.23 — deleting needs a fresh sign-in (rules)
      var n;
      try { n = await deleteHousehold(r, function (msg) { toast('\u23f3 ' + msg, 4000); }); }
      catch (e) { showServiceError('The household could not be fully deleted: ' + (e && e.message)
        + (/permission/i.test(String(e && e.message)) ? '\n\nThis copy\u2019s database rules need publishing first (⚙️ → 🏠 My household → 👥 Family Access → Show rules).' : '')
        + '\n\nWhat was already removed stays removed; run it again to finish.'); return false; }
      syncLog('save', 'Deleted a household from the management app', { name: r.name, code: r.code, items: n });
      // v37.72 — kept on the list, marked as deleted by you, with who was in it.
      try { await meterSet('mark-deleted', r.hid, { name: r.name, code: r.code, report: { name: r.name, code: r.code, createdAt: r.createdAt,
        referredBy: r.referredBy, members: r.members, links: r.links } }); } catch (e) {}
      S.open = null;
      await api.reload();
      var pid = (window.APP_CONFIG && APP_CONFIG.firebase && APP_CONFIG.firebase.projectId) || '';
      var open = await askConfirm({ icon: '✅', title: 'Deleted', message: '\u201c' + (r.name || r.code) + '\u201d and everything in it are gone (' + n + ' items).'
          + (who.length ? '\n\nTheir sign-ins are kept in Firebase\u2019s own list. To remove those too, open it and delete: ' + who.join(', ') + '.' : ''),
        okLabel: who.length ? 'Open Firebase\u2019s list of sign-ins' : 'OK', cancelLabel: 'Close' });
      if (open === true && who.length && pid) window.open('https://console.firebase.google.com/project/' + encodeURIComponent(pid) + '/authentication/users', '_blank', 'noopener');
      return n;
    },
    saveNote: async function () {
      var r = openRow();
      if (!r) return false;
      try { await meterSet('set-note', r.hid, { note: (document.getElementById('mgNote') || {}).value || '', project: r.project || undefined }); }
      catch (e) { showServiceError('Could not save the note: ' + e.message); return false; }
      toast('Note saved'); r.note = (document.getElementById('mgNote') || {}).value || '';
      return true;
    },
    csv: function () {
      var months = (S.meter && S.meter.months) || [];
      var head = ['Household', 'Identifier', 'Copy', 'Owner', 'Members', 'Recipes', 'Recipes counted', 'Member e-mails (terms agreed)'].concat(months.map(function (m) { return 'AI ' + m + ' ($)'; }))
        .concat(['Cap ($)', 'Linked with', 'Shared the app', 'Last active', 'Founded', 'Came through', 'Notes', 'Deleted', 'Left', 'Feature counts (by month)']);
      var lines = [head].concat(sorted(true).map(function (r) {
        return [r.name, r.code, r.copy, r.owner, r.members.length, r.recipesN || '', r.recipesN && r.reportAt ? new Date(r.reportAt).toISOString().slice(0, 10) : '', r.members.map(function (m) { return (m.email || '\u2014') + ' (' + m.role + (m.termsAt ? ', terms v' + (m.termsVersion || '?') + ' ' + new Date(m.termsAt).toISOString().slice(0, 10) : ', terms not agreed') + ')'; }).join('; ')]
          .concat(months.map(function (m) { var x = r.months.filter(function (y) { return y.month === m; })[0]; return x ? x.usd.toFixed(4) : '0'; }))
          .concat([r.cap == null ? '' : r.cap, r.links.map(function (l) { return l.name; }).join('; '), r.referred,
                   r.lastSeen ? new Date(r.lastSeen).toISOString().slice(0, 10) : '', r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : '',
                   r.referredBy, r.note, r.deleted ? deletedText(r.deleted) : '',
                   (r.left || []).map(function (x) { return (x.email || 'someone') + ' ' + new Date(x.at || 0).toISOString().slice(0, 10); }).join('; '),
                   Object.keys(r.usage || {}).sort().map(function (m) { return m + ': ' + Object.keys(r.usage[m]).sort().map(function (k) { return k + '=' + r.usage[m][k]; }).join(' '); }).join('; ')]);
      })).map(function (row) { return row.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); });
      var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'households-' + (S.rows.some(function (r) { return r.remote; }) ? 'all' : String((window.APP_CONFIG && APP_CONFIG.environment) || 'live')) + '-' + new Date().toISOString().slice(0, 10) + '.csv';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      return lines.length - 1;
    },
    _state: S, _load: load, _render: render, _trendsText: trendsCsvText, _setupFurthest: setupFurthest, _setupPathHtml: setupPathHtml, _setupOrder: SETUP_ORDER
  };
  window._manageLoaded = true;
})();
