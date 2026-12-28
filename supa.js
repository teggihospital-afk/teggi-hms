// Connection to Supabase: sign-in, roles and a small data layer used by app.js
"use strict";
window.ME = null; window.PERMS = new Set();
window.isAdmin = () => !!ME && ME.role === "admin";
window.can = f => isAdmin() || PERMS.has(f);

const FEATURES = [
  ["opd", "OPD queue and tokens", "Give OPD tokens, record vitals"],
  ["consult", "Consultation notes", "Examination, diagnosis, prescription; approve referral updates"],
  ["ipd", "Admissions and beds", "Admit, change bed, take advance, plan discharge"],
  ["clinical", "Doctor ward work", "Round notes, medicine orders, case-sheet checks, discharge summary"],
  ["nursing", "Nursing", "Vitals and I/O chart, recording medicine doses given"],
  ["lab", "Lab", "Order tests, collect samples, enter results"],
  ["lab_verify", "Verify lab reports", "Check results and release reports for printing"],
  ["vaccines", "Vaccines", "Record doses, vaccine due list"],
  ["pharmacy", "Pharmacy", "Sales and stock"],
  ["billing", "Billing", "Make bills, receive payments, add services"],
  ["bill_cancel", "Discounts and cancelling bills", "Give discounts, cancel bills, refunds"],
  ["reports", "Money reports", "Collection totals, billing heads, CSV, revenue on dashboard"],
  ["frontdesk", "Follow-ups and calls", "Call list, reminders, phone log"],
  ["referrals", "Referrals", "Referring doctors and updates"]
];
window.FEATURES = FEATURES;

const cfg = window.TEGGI_CONFIG || {};
window.SB = (cfg.url && cfg.key && window.supabase) ? supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

const errOf = e => { const x = new Error(e?.message || "Could not save"); x.code = e?.code || "db"; x.msg = e?.message; return x; };

// ---------- Data layer: collections of {id, doc} rows ----------
(function () {
  if (!SB) return;
  const col = f => "doc->>" + f;
  const apply = (q, filters) => {
    for (const [f, op, v] of filters) {
      if (op === "==") q = q.eq(col(f), String(v));
      else if (op === ">=") q = q.gte(col(f), String(v));
      else if (op === ">") q = q.not(col(f), "in", '("0","")').not(col(f), "is", null);
    }
    return q;
  };
  const match = (d, filters) => filters.every(([f, op, v]) => {
    const x = d?.[f];
    if (op === "==") return String(x) === String(v);
    if (op === ">=") return String(x ?? "") >= String(v);
    if (op === ">") return Number(x) > Number(v);
    return true;
  });
  const snapDoc = r => ({ id: r.id, exists: true, data: () => r.doc });
  async function fetchAll(table, filters) {
    const out = []; let from = 0;
    for (;;) {
      let q = apply(SB.from(table).select("id,doc"), filters).range(from, from + 999);
      const { data, error } = await q;
      if (error) throw errOf(error);
      out.push(...data);
      if (data.length < 1000) return out;
      from += 1000;
    }
  }
  // one realtime channel per table, fanned out to listeners
  const listeners = {}, channels = {};
  function listen(table, fn) {
    (listeners[table] = listeners[table] || []).push(fn);
    if (!channels[table]) {
      channels[table] = SB.channel("t_" + table)
        .on("postgres_changes", { event: "*", schema: "public", table }, p => (listeners[table] || []).forEach(f => f(p)))
        .subscribe();
    }
    return () => { listeners[table] = (listeners[table] || []).filter(f => f !== fn); };
  }
  function query(table, filters) {
    return {
      where: (f, op, v) => query(table, [...filters, [f, op, v]]),
      get: async () => ({ docs: (await fetchAll(table, filters)).map(snapDoc) }),
      onSnapshot(cb, err) {
        let alive = true;
        fetchAll(table, filters).then(rows => {
          if (!alive) return;
          cb({ docs: rows.map(snapDoc), docChanges: () => rows.map(r => ({ type: "added", doc: snapDoc(r) })), metadata: { fromCache: false } });
        }).catch(e => err && err(e));
        const off = listen(table, p => {
          let ch;
          if (p.eventType === "DELETE") ch = { type: "removed", del: true, doc: { id: p.old.id, data: () => ({}) } };
          else if (match(p.new.doc, filters)) ch = { type: "modified", doc: snapDoc(p.new) };
          else ch = { type: "removed", doc: { id: p.new.id, data: () => ({}) } };
          cb({ docs: [], docChanges: () => [ch], metadata: { fromCache: false } });
        });
        return () => { alive = false; off(); };
      }
    };
  }
  window.DB = {
    collection: t => query(t, []),
    doc(path) {
      const [table, id] = path.split("/");
      return {
        async set(doc) {
          const u = await SB.from(table).update({ doc }).eq("id", id).select("id");
          if (u.error) throw errOf(u.error);
          if (u.data.length) return;
          const i = await SB.from(table).insert({ id, doc });
          if (i.error) throw errOf(i.error);
        },
        async get() {
          const { data, error } = await SB.from(table).select("id,doc").eq("id", id).maybeSingle();
          if (error) throw errOf(error);
          return data ? snapDoc(data) : { id, exists: false, data: () => undefined };
        },
        async delete() {
          const { error } = await SB.from(table).delete().eq("id", id);
          if (error) throw errOf(error);
        },
        onSnapshot(cb, err) {
          const run = () => this.get().then(s => cb({ ...s, metadata: { fromCache: false } })).catch(e => err && err(e));
          run();
          return listen(table, p => { if ((p.new?.id || p.old?.id) === id) run(); });
        }
      };
    }
  };
})();

// Downloads work normally outside Claude
window.DL = {
  async save({ filename, data }) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
};

// ---------- Sign-in screens ----------
(function () {
  const $ = s => document.querySelector(s);
  const auth = $("#auth"), app = $("#app"), box = $("#authbox");
  const show = html => { app.hidden = true; auth.hidden = false; box.innerHTML = html; const f = box.querySelector("input"); if (f) f.focus(); };
  const msg = (t, ok) => { const m = box.querySelector(".amsg"); if (m) { m.textContent = t; m.className = "amsg" + (ok ? " ok" : ""); } };
  const busy = (b, on) => { const k = box.querySelector("button[type=submit]"); if (k) { k.disabled = on; k.textContent = on ? "Please wait…" : k.dataset.t; } };

  function login(note) {
    if (!note) { try { note = sessionStorage.getItem("teggiMsg") || ""; sessionStorage.removeItem("teggiMsg"); } catch (e) {} }
    show(`<h1>Sign in</h1><p class="s">Teggi Hospital staff only.</p>
    <form id="fLogin"><label for="le">Username</label><input id="le" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="firstname.lastname" required>
    <label for="lp">Password</label><input id="lp" type="password" autocomplete="current-password" required>
    <p class="amsg${note ? " ok" : ""}" role="alert">${note || ""}</p><button class="b p wide" type="submit" data-t="Sign in">Sign in</button></form>
    <p class="s" style="margin-top:12px">First time? Your password is your phone number. You will then choose your own password. New staff get their username from the administrator.</p>
    <div class="alinks"><button class="lnk" id="goForgot">Forgot password</button></div>`);
    $("#goForgot").onclick = forgot;
    $("#fLogin").onsubmit = async e => {
      e.preventDefault(); busy(0, true); touch(true); typedPw = $("#lp").value.trim();
      const u = $("#le").value.trim().toLowerCase().replace(/\s+/g, ".");
      const { error } = await SB.auth.signInWithPassword({ email: u.includes("@") ? u : u + "@staff.sihospitalhms.in", password: $("#lp").value.trim() });
      busy(0, false);
      if (error) { typedPw = null; return msg(/confirm/i.test(error.message) ? "Please confirm your email first, using the link we sent you." : "Username or password is wrong."); }
      logEvent("login");
    };
  }
  function signup() {
    show(`<h1>Create staff account</h1><p class="s">After you sign up, the administrator approves your account and gives you a role.</p>
    <form id="fSign"><label for="sn">Your name</label><input id="sn" autocomplete="name" required>
    <label for="se">Email</label><input id="se" type="email" autocomplete="username" required>
    <label for="sp">Choose a password</label><input id="sp" type="password" autocomplete="new-password" minlength="8" required><small>At least 8 characters.</small>
    <p class="amsg" role="alert"></p><button class="b p wide" type="submit" data-t="Create account">Create account</button></form>
    <div class="alinks"><button class="lnk" id="goLogin">Back to sign in</button></div>`);
    $("#goLogin").onclick = () => login();
    $("#fSign").onsubmit = async e => {
      e.preventDefault(); busy(0, true);
      const { data, error } = await SB.auth.signUp({ email: $("#se").value.trim(), password: $("#sp").value, options: { data: { name: $("#sn").value.trim() }, emailRedirectTo: location.origin + location.pathname } });
      busy(0, false);
      if (error) return msg(error.message);
      if (!data.session) login("Account created. Check your email for a confirmation link, then sign in.");
    };
  }
  function forgot() {
    show(`<h1>Forgot password</h1><p>Staff: your first password was your phone number. If you changed it and forgot it, ask the administrator to reset it to your phone number.</p><p class="s">Administrator with an email login: enter your email and we will send a reset link.</p>
    <form id="fForgot"><label for="fe">Email</label><input id="fe" type="email" required>
    <p class="amsg" role="alert"></p><button class="b p wide" type="submit" data-t="Send link">Send link</button></form>
    <div class="alinks"><button class="lnk" id="goLogin">Back to sign in</button></div>`);
    $("#goLogin").onclick = () => login();
    $("#fForgot").onsubmit = async e => {
      e.preventDefault(); busy(0, true);
      const { error } = await SB.auth.resetPasswordForEmail($("#fe").value.trim(), { redirectTo: location.origin + location.pathname });
      busy(0, false); msg(error ? error.message : "If that email has an account, a reset link is on its way.", !error);
    };
  }
  function newPass() {
    show(`<h1>Set a new password</h1><form id="fNew"><label for="np">New password</label><input id="np" type="password" autocomplete="new-password" minlength="8" required>
    <p class="amsg" role="alert"></p><button class="b p wide" type="submit" data-t="Save password">Save password</button></form>`);
    $("#fNew").onsubmit = async e => {
      e.preventDefault(); busy(0, true);
      const { error } = await SB.auth.updateUser({ password: $("#np").value });
      busy(0, false); if (error) return msg(error.message); start();
    };
  }
  // first sign-in (password is still the phone number): a new password must be set before anything else
  function mustPass() {
    show(`<h1>Set your own password</h1><p>You signed in with your phone number. For patient safety, choose your own password before you continue.</p>
    <form id="fMust"><label for="mp1">New password</label><input id="mp1" type="password" autocomplete="new-password" required>
    <label for="mp2">Type it again</label><input id="mp2" type="password" autocomplete="new-password" required>
    <small>At least 8 letters or numbers, and not your phone number. Don't share it with anyone.</small>
    <p class="amsg" role="alert"></p><button class="b p wide" type="submit" data-t="Save and continue">Save and continue</button></form>
    <div class="alinks"><button class="lnk" id="mOut">Sign out</button></div>`);
    $("#mOut").onclick = () => window.signOutNow();
    $("#fMust").onsubmit = async e => {
      e.preventDefault(); const a = $("#mp1").value, b = $("#mp2").value, ph = String(ME.phone || "");
      if (a.length < 8) return msg("Use at least 8 characters.");
      if (a !== b) return msg("The two passwords don't match.");
      if (ph && (a === ph || a.replace(/\D/g, "") === ph)) return msg("Choose something other than your phone number.");
      busy(0, true);
      const { error } = await SB.auth.updateUser({ password: a });
      busy(0, false);
      if (error) return msg(/different|same/i.test(error.message) ? "That is your current password. Choose a new one." : error.message);
      try { sessionStorage.removeItem("teggiMustPw"); } catch (e) {}
      start();
    };
  }
  function pending() {
    show(`<h1>Waiting for approval</h1><p>Your account (${(ME?.email || "").replace(/[<>&"]/g, "")}) is created. The administrator needs to approve it and give you a role before you can use the system.</p>
    <p class="s">Once approved, tap Check again.</p><div class="row" style="margin-top:16px"><button class="b p" id="again">Check again</button><button class="b" id="out">Sign out</button></div>`);
    $("#again").onclick = start; $("#out").onclick = () => window.signOutNow();
  }

  // ---- sign-in / sign-out records and idle sign-out (15 min staff, 30 min administrator) ----
  const KEY = "teggiLastActive", RKEY = "teggiRole";
  let typedPw = null;
  const idleMin = () => { let r = window.ME && ME.role; if (!r) { try { r = localStorage.getItem(RKEY); } catch (e) {} } return r === "admin" ? 30 : 15; };
  const idleMs = () => idleMin() * 60 * 1000;
  const logEvent = async k => { try { await SB.rpc("log_event", { kind: k }); } catch (e) {} };
  window.logEvent = logEvent;
  const lastActive = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  let wrote = 0, idleT = null;
  const touch = force => {
    const n = Date.now();
    if (force || n - wrote > 15000) { wrote = n; try { localStorage.setItem(KEY, String(n)); } catch (e) {} }
    clearTimeout(idleT); idleT = setTimeout(checkIdle, idleMs() + 1000);
  };
  async function checkIdle() {
    if (!window.ME || app.hidden) return;
    const gone = Date.now() - (lastActive() || Date.now());
    if (gone >= idleMs()) return idleOut();
    clearTimeout(idleT); idleT = setTimeout(checkIdle, idleMs() - gone + 1000);
  }
  async function idleOut() {
    try { sessionStorage.setItem("teggiMsg", "You were signed out after " + idleMin() + " minutes without activity. Please sign in again."); } catch (e) {}
    await logEvent("timeout"); await SB.auth.signOut();
  }
  ["click", "keydown", "touchstart", "scroll", "mousemove"].forEach(ev => addEventListener(ev, () => { if (window.ME && !app.hidden) touch(); }, { passive: true, capture: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkIdle(); });
  window.signOutNow = async () => { await logEvent("logout"); await SB.auth.signOut(); };

  // ---- duty roster: outside their duty, staff are fully blocked (the database enforces it too) ----
  const SHT = { day: "Day · 9 am – 8 pm", night: "Night · 8 pm – 9 am", off: "Off" };
  async function dutyCheck() {
    let d = null;
    try { const r = await SB.rpc("my_duty"); d = r.data; } catch (e) {}
    if (!d || d.ok) return true;
    if (d.mode === "pick") return pickScreen(d);
    const t = String(d.now || "").slice(0, 10), hm = String(d.now || "").slice(11, 16);
    let next = "";
    if (d.mode === "day") next = hm < "08:30" ? "today at 9 am" : "tomorrow at 9 am";
    else {
      if (d.today === "night" && hm < "19:30") next = "Night duty, today at 8 pm";
      else if (d.today === "day" && hm < "08:30") next = "Day duty, today at 9 am";
      else {
        const { data: rows } = await SB.from("duty").select("d,shift").eq("user_id", ME.id).gte("d", t).order("d").limit(40);
        let last = d.today; const map = {}; (rows || []).forEach(x => map[x.d] = x.shift);
        const base = new Date(t + "T00:00:00");
        for (let i = 1; i <= 40; i++) { const x = new Date(base); x.setDate(x.getDate() + i); const k = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
          const v = map[k] || last; last = v;
          if (v === "day" || v === "night") { next = (v === "day" ? "Day duty, " : "Night duty, ") + x.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" }) + (v === "day" ? " at 9 am" : " at 8 pm"); break; } }
      }
    }
    show(`<h1>You are off duty</h1><p>The hospital system opens only during your duty hours, with 30 minutes before and after for handover.</p>
    <p><b>Today:</b> ${d.mode === "day" ? SHT.day : (SHT[d.today] || "Not set")}</p>${next ? `<p><b>Your next duty:</b> ${next}</p>` : ""}
    <p class="s">If you are covering an emergency or a swapped shift, ask the administrator to allow extra duty, then tap Check again.</p>
    <div class="row" style="margin-top:16px"><button class="b p" id="again">Check again</button><button class="b" id="out">Sign out</button></div>`);
    $("#again").onclick = start; $("#out").onclick = () => window.signOutNow();
    return false;
  }
  // ---- staff who choose their shift at sign-in ----
  function pickScreen(d) {
    const hm = String(d.now || "").slice(11, 16), dayOk = hm >= "09:00" && hm <= "20:00", nightOk = hm >= "20:00" || hm <= "09:00";
    const L = d.last ? (d.last.shift === "day" ? "Day" : "Night") + " shift of " + new Date(d.last.d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
    const bt = (id, ok, t, h) => `<button class="b ${ok ? "p" : ""}" id="${id}" ${ok ? "" : "disabled"} style="flex:1;min-height:72px;font-size:19px;line-height:1.3">${t}<br><small style="font-weight:400">${h}</small></button>`;
    show(`<h1>Which shift are you on?</h1><p>Choose your shift to open the hospital system. It stays open until 15 minutes after your shift ends (Day till 8:15 pm, Night till 9:15 am), then closes.</p>
    <div class="row" style="gap:12px;margin:16px 0;flex-wrap:nowrap">${bt("pkD", dayOk, "Day", "9 am – 8 pm")}${bt("pkN", nightOk, "Night", "8 pm – 9 am")}</div>
    ${!dayOk && !nightOk ? `<p>No shift can be chosen right now.</p>` : ""}${L ? `<p class="s">Your last shift: ${L}.</p>` : ""}
    <p id="pkMsg" style="color:#b3261e;font-weight:600"></p>
    <div class="row" style="margin-top:8px"><button class="b" id="again">Check again</button><button class="b" id="out">Sign out</button></div>`);
    const go = async s => { const m = $("#pkMsg"); m.textContent = "Opening…"; let r = null; try { r = await SB.rpc("pick_shift", { p_shift: s }); } catch (e) {}
      const dt = r && r.data; if (!dt || !dt.ok) { m.textContent = (dt && dt.msg) || (r && r.error && r.error.message) || "Could not open. Check the internet and try again."; return; }
      start(); };
    if (dayOk) $("#pkD").onclick = () => go("day");
    if (nightOk) $("#pkN").onclick = () => go("night");
    $("#again").onclick = start; $("#out").onclick = () => window.signOutNow();
    return false;
  }
  setInterval(async () => { if (window.ME && ME.role && ME.role !== "admin" && !app.hidden && !(await dutyCheck())) { /* duty ended: screen switched */ } }, 5 * 60 * 1000);

  let started = false;
  async function start() {
    const { data: { session } } = await SB.auth.getSession();
    if (!session) { started = false; return login(); }
    const la = lastActive();
    if (la && Date.now() - la >= idleMs()) return idleOut();
    touch(true);
    const { data: prof, error } = await SB.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
    if (error) return show(`<h1>Cannot connect</h1><p>${String(error.message).replace(/[<>&]/g, "")}</p><p class="s">Check that the database setup was run.</p>`);
    ME = prof || { id: session.user.id, email: session.user.email, role: "pending", active: true };
    if (!ME.active || ME.role === "pending") return pending();
    try { localStorage.setItem(RKEY, ME.role); } catch (e) {}
    if (typedPw !== null) { if (ME.username && ME.phone && typedPw === ME.phone) { try { sessionStorage.setItem("teggiMustPw", "1"); } catch (e) {} } typedPw = null; }
    let must = false; try { must = sessionStorage.getItem("teggiMustPw") === "1"; } catch (e) {}
    if (must) return mustPass();
    if (ME.role !== "admin" && !(await dutyCheck())) return;
    const { data: perms } = await SB.from("role_perms").select("feature,allowed").eq("role", ME.role);
    PERMS = new Set((perms || []).filter(p => p.allowed).map(p => p.feature));
    auth.hidden = true; app.hidden = false;
    if (!started) { started = true; window.startApp(); }
  }
  window.restartAuth = start;

  if (!SB) {
    show(`<h1>Setup needed</h1><p>The database connection is not set yet. Put the Supabase project URL and publishable key into <b>config.js</b>.</p>`);
    return;
  }
  SB.auth.onAuthStateChange((ev) => {
    if (ev === "PASSWORD_RECOVERY") return newPass();
    if (ev === "SIGNED_OUT") { location.hash = ""; location.reload(); }
    if (ev === "SIGNED_IN" && !started) start();
  });
  start();
})();
