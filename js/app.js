(function () {
  const Store = window.YCKMC_Store;
  const I18N = window.YCKMC_I18N;

  const state = {
    user: null,
    section: "A1", // "A1" | "A2"
    tab: "matrix",
    // Notes filter
    noteCat: "all",
    // Practice studio state
    filterTopic: "all",
    filterYear: "all",
    filterStatus: "all",
    selectedQId: null,
    showScheme: false,
    checkedRubric: [],
    scratchpad: "",
    // Timed mock state
    mockRunning: false,
    mockSecondsLeft: 35 * 60,
    mockTimerHandle: null,
    // Teacher roster visibility
    showInitialPwds: true,
    // QBank filter & modal
    qbank2026Only: false,
    qbankSearch: "",
    editingQuestion: null,
    // Random Complete A(1) Paper state
    rndMode: "algo", // "algo" | "past" | "topic"
    rndTopicId: "indices",
    rndCount: 5,
    rndCode: "",
    rndPaper: null,
    rndRevealMap: {},
    rndChecked: {},
    // Admin Batch Account Management state
    admRoleFilter: "student", // "student" | "all"
    admClassFilter: "all",
    admSearch: "",
    admSelected: [],
    admNewPwd: "123456",
    // Teacher/Admin Usage Monitor state
    monStatus: "all", // "all" | "active7d" | "stale" | "never"
    monClass: "all",
    monSearch: "",
    monSort: "last_active", // "last_active" | "seat" | "time" | "attempts"
    // S6 Bilingual Formulae List state
    fmlLang: null, // null = follow Store.lang, or "zh" | "en"
    fmlPage: 1,
    fmlZoom: "fit", // "fit" | 0.85 | 1 | 1.25 | 1.5
    fmlStrand: "all",
    fmlSearch: "",
    // Toast & Login Error
    loginError: "",
    toastMsg: "",
    toastTimer: null
  };

  function t(key) {
    const dict = I18N[Store.lang] || I18N.zh;
    return dict[key] || I18N.zh[key] || key;
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRichText(raw) {
    // Escape HTML first, then apply **bold** and `code` markdown while leaving LaTeX $...$ intact for KaTeX
    return esc(raw || "")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code class='mono' style='background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:0.9em;'>$1</code>");
  }

  function renderMath(rootEl) {
    if (!rootEl || typeof window.renderMathInElement !== "function") return;
    try {
      window.renderMathInElement(rootEl, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false }
        ],
        throwOnError: false
      });
    } catch (e) {
      console.warn("KaTeX render warning:", e);
    }
  }

  function showToast(msg) {
    state.toastMsg = msg;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    renderToast();
    state.toastTimer = setTimeout(() => {
      state.toastMsg = "";
      renderToast();
    }, 3000);
  }

  function renderToast() {
    const existing = document.getElementById("yckmc-toast");
    if (existing) existing.remove();
    if (!state.toastMsg) return;
    const div = document.createElement("div");
    div.id = "yckmc-toast";
    div.className = "toast";
    div.textContent = state.toastMsg;
    document.body.appendChild(div);
  }

  function renderQuestionSvg(svgStr) {
    const raw = String(svgStr || "").trim();
    if (!raw) return "";
    if (!/^<svg\b/i.test(raw)) {
      return `<div class="q-svg-wrap">${raw}</div>`;
    }
    const vbMatch = raw.match(/viewBox\s*=\s*["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
    const vw = vbMatch ? (parseFloat(vbMatch[1]) || 320) : 320;
    const vh = vbMatch ? (parseFloat(vbMatch[2]) || 200) : 200;
    const scale = Math.min(1.2, 540 / vw, 265 / vh);
    const dispW = Math.max(120, Math.round(vw * scale));
    const dispH = Math.max(70, Math.round(vh * scale));

    let svgDoc = raw;
    const hasXmlns = /^<svg\b[^>]*\bxmlns\s*=/i.test(svgDoc);
    const hasW = /^<svg\b[^>]*\bwidth\s*=/i.test(svgDoc);
    const hasH = /^<svg\b[^>]*\bheight\s*=/i.test(svgDoc);
    const hasFont = /^<svg\b[^>]*\bfont-family\s*=/i.test(svgDoc);
    const extra =
      (hasXmlns ? "" : ' xmlns="http://www.w3.org/2000/svg"') +
      (hasW ? "" : ` width="${vw}"`) +
      (hasH ? "" : ` height="${vh}"`) +
      (hasFont ? "" : ' font-family="PingFang HK, Microsoft JhengHei, Noto Sans TC, Arial, sans-serif"');
    if (extra) svgDoc = svgDoc.replace(/^<svg\b/i, `<svg${extra}`);

    const dataUri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgDoc);
    return `<div class="q-svg-wrap"><img class="q-svg" src="${dataUri}" width="${dispW}" height="${dispH}" style="width:${dispW}px;max-width:100%;height:auto;aspect-ratio:${vw}/${vh};" alt="試題附圖 / Figure" /></div>`;
  }

  function getActiveTopics() {
    return state.section === "A2" ? (window.YCKMC_A2_TOPICS || []) : (window.YCKMC_TOPICS || []);
  }

  function getAllTopicsCombined() {
    return (window.YCKMC_TOPICS || []).concat(window.YCKMC_A2_TOPICS || []);
  }

  function getTopicById(id) {
    return getAllTopicsCombined().find((tp) => tp.id === id) || { id, zh: id, en: id };
  }

  function switchSection(sec) {
    const next = sec === "A2" ? "A2" : "A1";
    if (state.section === next) return;
    state.section = next;
    state.filterTopic = "all";
    state.selectedQId = null;
    state.noteCat = "all";
    state.rndPaper = null;
    state.rndCode = "";
    state.rndTopicId = next === "A2" ? "a2_polynomials" : "indices";
    state.rndCount = next === "A2" ? 3 : 5;
    state.rndRevealMap = {};
    state.rndChecked = {};
    render();
  }

  function topicLabel(tp) {
    if (!tp) return "";
    return Store.lang === "zh" ? tp.zh : tp.en;
  }

  function questionMatchesTopic(q, topicId) {
    if (topicId === "all") return true;
    if (q.topicId === topicId) return true;
    if (Array.isArray(q.subTopics) && q.subTopics.some((st) => st.topicId === topicId)) return true;
    return false;
  }

  function getFilteredQuestions() {
    const all = Store.getAllQuestions(state.section);
    const uname = state.user ? state.user.username : "";
    return all.filter((q) => {
      if (!questionMatchesTopic(q, state.filterTopic)) return false;
      if (state.filterYear !== "all" && String(q.year) !== String(state.filterYear)) return false;
      if (state.filterStatus !== "all" && uname) {
        const att = Store.getAttempt(uname, q.id);
        if (state.filterStatus === "todo" && att) return false;
        if (state.filterStatus === "wrong" && (!att || att.earned_marks >= att.full_marks)) return false;
        if (state.filterStatus === "full" && (!att || att.earned_marks < att.full_marks)) return false;
      }
      return true;
    });
  }

  function selectQuestion(q) {
    if (!q) {
      state.selectedQId = null;
      return;
    }
    state.selectedQId = q.id;
    state.showScheme = false;
    const att = state.user ? Store.getAttempt(state.user.username, q.id) : null;
    state.checkedRubric = att && Array.isArray(att.checked_rubric) ? att.checked_rubric.slice() : [];
    state.scratchpad = att ? att.student_note || "" : "";
  }

  function jumpToPractice({ topicId = "all", year = "all", qId = null }) {
    state.tab = "practice";
    state.filterTopic = topicId;
    state.filterYear = String(year);
    state.filterStatus = "all";
    const list = getFilteredQuestions();
    let target = qId ? list.find((q) => q.id === qId) : null;
    if (!target && list.length) target = list[0];
    selectQuestion(target);
    render();
  }

  function computeUserStats(username, section) {
    const sec = section || state.section || "A1";
    const topics = sec === "A2" ? (window.YCKMC_A2_TOPICS || []) : (window.YCKMC_TOPICS || []);
    const topicIds = new Set(topics.map((tp) => tp.id));
    const secQIds = new Set(Store.getAllQuestions(sec).map((q) => q.id));
    const attempts = Store.getUserAttempts(username).filter((a) => secQIds.has(a.question_id) || topicIds.has(a.topic_id));
    const totalDone = attempts.length;
    let earned = 0, full = 0;
    const byTopic = {};
    topics.forEach((tp) => {
      byTopic[tp.id] = { earned: 0, full: 0, count: 0 };
    });
    attempts.forEach((a) => {
      earned += a.earned_marks || 0;
      full += a.full_marks || 0;
      if (byTopic[a.topic_id]) {
        byTopic[a.topic_id].earned += a.earned_marks || 0;
        byTopic[a.topic_id].full += a.full_marks || 0;
        byTopic[a.topic_id].count += 1;
      }
    });
    const avgPct = full > 0 ? Math.round((earned / full) * 100) : 0;
    const weakTopics = Object.entries(byTopic)
      .filter(([, v]) => v.count > 0 && (v.earned / v.full) < 0.7)
      .sort((a, b) => (a[1].earned / a[1].full) - (b[1].earned / b[1].full))
      .map(([tid]) => tid);
    return { totalDone, earned, full, avgPct, byTopic, weakTopics, attempts };
  }

  function isGuestUser(u) {
    return !!(u && (u.role === "guest" || String(u.username || "").toLowerCase() === "guest"));
  }

  function getTabsForRole(role, user) {
    const rndLabel = state.section === "A2" ? t("nav_random_a2") : t("nav_random");
    if (isGuestUser(user)) {
      return [
        { id: "matrix", label: t("nav_matrix") },
        { id: "practice", label: t("nav_practice") },
        { id: "random", label: rndLabel }
      ];
    }
    if (role === "admin") {
      return [
        { id: "teachers", label: t("nav_teachers") },
        { id: "admin_accounts", label: t("nav_admin_accounts") },
        { id: "monitor", label: t("nav_monitor") },
        { id: "class_stats", label: t("nav_class_stats") },
        { id: "qbank", label: t("nav_qbank") },
        { id: "matrix", label: t("nav_matrix") },
        { id: "notes", label: t("nav_notes") },
        { id: "formulae", label: t("nav_formulae") },
        { id: "practice", label: t("nav_practice") },
        { id: "random", label: rndLabel },
        { id: "cloud", label: t("nav_cloud") }
      ];
    }
    if (role === "teacher") {
      return [
        { id: "monitor", label: t("nav_monitor") },
        { id: "class_stats", label: t("nav_class_stats") },
        { id: "students", label: t("nav_students") },
        { id: "matrix", label: t("nav_matrix") },
        { id: "notes", label: t("nav_notes") },
        { id: "formulae", label: t("nav_formulae") },
        { id: "practice", label: t("nav_practice") },
        { id: "random", label: rndLabel },
        { id: "qbank", label: t("nav_qbank") }
      ];
    }
    return [
      { id: "matrix", label: t("nav_matrix") },
      { id: "notes", label: t("nav_notes") },
      { id: "formulae", label: t("nav_formulae") },
      { id: "practice", label: t("nav_practice") },
      { id: "random", label: rndLabel },
      { id: "analytics", label: t("nav_analytics") }
    ];
  }

  // ==================== RENDERERS ====================

  function renderLogin() {
    const isZh = Store.lang === "zh";
    return `
      <div class="login-shell">
        <div class="login-topbar">
          <span class="sync-badge ${Store.isCloudMode() ? "sync-cloud" : "sync-local"}">
            ${Store.isCloudMode() ? "☁ " + t("storageCloud") : "💻 " + t("storageLocal")}
          </span>
          <button class="btn btn-sm btn-ghost-light" data-action="toggle-lang">🌐 ${t("langToggle")}</button>
        </div>

        <div class="login-card">
          <div class="login-hero">
            <div class="login-brand-row">
              <div class="login-logo-box">
                <img src="assets/yckmc-logo.png" alt="YCKMC Logo" class="login-logo-img" />
              </div>
              <div class="login-school-text">
                <h1>${t("schoolName")}</h1>
                <p class="sub">${t("schoolSub")}</p>
              </div>
            </div>
            <div><span class="sys-badge">${t("appTitle")}</span></div>
          </div>
          <div class="login-body">
            <h2 style="margin:0 0 4px;font-size:18px;color:var(--navy-900);">${t("loginTitle")}</h2>
            <p style="margin:0 0 18px;font-size:13px;color:var(--slate-500);">${t("loginSubtitle")}</p>
            ${state.loginError ? `<div class="alert-error">${esc(state.loginError)}</div>` : ""}
            <form id="login-form">
              <div class="form-group">
                <label for="login-user">${t("username")}</label>
                <input id="login-user" class="form-control" autocomplete="username" placeholder="${isZh ? "輸入管理員 / 老師 / 學生登入名稱" : "Admin / Teacher / Student username"}" required />
              </div>
              <div class="form-group">
                <label for="login-pwd">${t("password")}</label>
                <input id="login-pwd" type="password" class="form-control" autocomplete="current-password" required />
              </div>
              <button type="submit" id="login-submit-btn" class="btn btn-primary btn-block">${t("loginBtn")}</button>
            </form>

            <div class="demo-box" style="border-style:solid;border-color:#cbd5e1;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;color:var(--navy-900);font-weight:700;">
                <span>🔒</span>
                <span>${isZh ? "AES-256-CBC + HMAC-SHA256 加密金庫保護" : "Protected by AES-256-CBC + HMAC-SHA256 Encrypted Vault"}</span>
              </div>
              <div style="font-size:11.5px;color:var(--slate-500);line-height:1.5;">
                ${isZh
                  ? "所有 2012–2026 歷屆試題、評分標準及溫習重點均經高強度密鑰加密封裝，須以校內授權戶口登入方可在瀏覽器記憶體即時解密。"
                  : "All 2012–2026 past papers, marking schemes, and revision notes are cryptographically encrypted and decrypted in memory only upon verified login."}
              </div>
              <div style="padding-top:4px;border-top:1px solid var(--slate-200);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:11.5px;color:var(--slate-500);">${isZh ? "持有老師派發的班別同步檔？" : "Have a teacher class sync file?"}</span>
                <label class="btn btn-xs btn-outline" style="cursor:pointer;">
                  📤 ${t("importClassJson")}
                  <input type="file" id="import-class-file" accept=".json" style="display:none;" />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderHeader() {
    const u = state.user;
    const guest = isGuestUser(u);
    const roleClass = guest ? "role-guest" : u.role === "admin" ? "role-admin" : u.role === "teacher" ? "role-teacher" : "role-student";
    const roleLabel = guest ? t("role_guest") : t("role_" + u.role);
    const tabs = getTabsForRole(u.role, u);
    return `
      <header class="app-header">
        <div class="header-inner">
          <div class="brand-block">
            <div class="brand-logo">
              <img src="assets/yckmc-logo.png" alt="YCKMC Logo" class="brand-logo-img" />
            </div>
            <div>
              <div class="brand-title">${t("schoolName")} · ${t("appShort")}</div>
              <div class="brand-sub">${t("schoolSub")} (2012–2026)</div>
            </div>
          </div>
          <div class="header-actions">
            <span class="sync-badge ${Store.isCloudMode() ? "sync-cloud" : "sync-local"}">
              ${Store.isCloudMode() ? "☁ " + t("storageCloud") : "💻 " + t("storageLocal")}
            </span>
            ${Store.isCloudMode() ? `<button class="btn btn-sm btn-ghost-light" data-action="pull-cloud" title="${Store.lang === "zh" ? "重新整理雲端最新進度" : "Refresh Cloud Data"}">🔄 ${Store.lang === "zh" ? "同步" : "Sync"}</button>` : ""}
            <button class="btn btn-sm btn-ghost-light" data-action="toggle-lang">🌐 ${t("langToggle")}</button>
            <div class="user-pill">
              <span class="role-tag ${roleClass}">${roleLabel}</span>
              <strong>${esc(u.display_name)}</strong>
              <span class="mono" style="opacity:.75;font-size:11.5px;">(${esc(u.username)})</span>
            </div>
            <button class="btn btn-sm btn-ghost-light" data-action="logout">${t("logout")}</button>
          </div>
        </div>
      </header>
      <nav class="nav-bar">
        <div class="nav-inner">
          <div class="sec-switcher" role="tablist" aria-label="Section Switcher">
            <button class="sec-pill ${state.section === "A1" ? "active-a1" : ""}" data-switch-sec="A1">📘 ${Store.lang === "zh" ? "甲部(1) A1" : "Sec A(1)"}</button>
            <button class="sec-pill ${state.section === "A2" ? "active-a2" : ""}" data-switch-sec="A2">📙 ${Store.lang === "zh" ? "甲部(2) A2" : "Sec A(2)"}</button>
          </div>
          ${tabs.map((tb) => `
            <button class="nav-tab ${state.tab === tb.id ? "active" : ""}" data-tab="${tb.id}">${tb.label}</button>
          `).join("")}
        </div>
      </nav>
    `;
  }

  function renderMatrixView() {
    const isA2 = state.section === "A2";
    const years = window.YCKMC_YEARS;
    const topics = getActiveTopics();
    const allQ = Store.getAllQuestions(state.section);
    const stats = computeUserStats(state.user.username, state.section);
    const officialCount = allQ.filter((q) => q.status !== "pending").length;
    const reservedCount = allQ.filter((q) => q.status === "pending").length;

    const weakestLabel = stats.weakTopics.length
      ? stats.weakTopics.slice(0, 2).map((id) => topicLabel(getTopicById(id))).join("、")
      : (Store.lang === "zh" ? "暫無（繼續加油！）" : "None yet");

    const rowsHtml = topics.map((tp) => {
      const freq = years.filter((y) => tp.matrix[y] != null).length;
      const cells = years.map((y) => {
        const val = tp.matrix[y];
        const is2026 = y === 2026;
        if (val == null) return `<td class="${is2026 ? "col-2026" : ""}"></td>`;
        const matches = allQ.filter((q) => q.year === y && questionMatchesTopic(q, tp.id));
        const firstQ = matches[0];
        let stClass = "";
        let isOos = false;
        let titleTip = `${y} ${topicLabel(tp)} (${val})`;
        if (firstQ) {
          isOos = !!firstQ.outOfSyllabus;
          if (firstQ.status === "pending") {
            stClass = "st-reserved";
          } else {
            const att = Store.getAttempt(state.user.username, firstQ.id);
            if (att) {
              if (att.earned_marks >= att.full_marks) stClass = "st-full";
              else if (att.earned_marks > 0) stClass = "st-partial";
              else stClass = "st-zero";
              titleTip += ` — ${att.earned_marks}/${att.full_marks}`;
            } else if (isOos) {
              stClass = "st-oos";
            }
          }
          if (isOos) {
            titleTip += " · " + (Store.lang === "zh" ? (firstQ.outOfSyllabusTag_zh || "已刪減課題") : (firstQ.outOfSyllabusTag_en || "Out of Syllabus"));
          }
        }
        return `
          <td class="${is2026 ? "col-2026" : ""}">
            <button class="matrix-cell-btn ${stClass}" title="${esc(titleTip)}"
              data-jump-topic="${tp.id}" data-jump-year="${y}" data-jump-qid="${firstQ ? firstQ.id : ""}">
              ${val}${isOos ? "<sup style='font-size:9px;margin-left:1px;'>刪</sup>" : ""}
            </button>
          </td>
        `;
      }).join("");

      return `
        <tr>
          <td class="topic-cell" data-jump-topic="${tp.id}" data-jump-year="all">
            <span class="topic-zh">${tp.order}. ${esc(tp.zh)}</span>
            <span class="topic-en">${esc(tp.en)}</span>
          </td>
          ${cells}
          <td style="font-weight:700;color:var(--navy-800);">${freq}/15</td>
        </tr>
      `;
    }).join("");

    return `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${t("kpi_done")}</div>
          <div class="kpi-val">${stats.totalDone} <span style="font-size:15px;color:var(--slate-500);font-weight:600;">/ ${officialCount}</span></div>
          <div class="kpi-sub">2012–2025 真題 + 2026 預留 ${reservedCount} 題</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t("kpi_avg")}</div>
          <div class="kpi-val" style="color:${stats.avgPct >= 75 ? "var(--emerald-600)" : stats.avgPct >= 50 ? "var(--amber-600)" : "var(--navy-900)"};">${stats.avgPct}%</div>
          <div class="kpi-sub">${isA2 ? "換算卷一甲(2)" : "換算卷一甲(1)"} ≈ ${Math.round(stats.avgPct * 0.35 * 10) / 10} / 35</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t("kpi_marks")}</div>
          <div class="kpi-val">${stats.earned} <span style="font-size:15px;color:var(--slate-500);font-weight:600;">/ ${stats.full}</span></div>
          <div class="kpi-sub">${t("marksUnit")}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${t("kpi_weak")}</div>
          <div class="kpi-val" style="font-size:16px;margin-top:8px;color:var(--rose-600);">${esc(weakestLabel)}</div>
          <div class="kpi-sub">&lt; 70% 得分率自動標記</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${isA2 ? t("matrixTitle_a2") : t("matrixTitle")}</h2>
            <p class="card-desc">${t("matrixDesc")}</p>
          </div>
          <button class="btn btn-sm btn-blue" data-action="go-practice-all">${t("nav_practice")} →</button>
        </div>

        <div class="legend-row">
          <span><span class="legend-dot" style="background:#fff;border:1px solid #cbd5e1;"></span>${t("legendPending")}</span>
          <span><span class="legend-dot" style="background:#d1fae5;border:1px solid #34d399;"></span>${t("legendFull")}</span>
          <span><span class="legend-dot" style="background:#fef3c7;border:1px solid #fbbf24;"></span>${t("legendPartial")}</span>
          <span><span class="legend-dot" style="background:#ffedd5;border:1px dashed #fb923c;"></span>${t("legendReserved")}</span>
          <span><span class="legend-dot" style="background:#f3e8ff;border:1px dashed #c084fc;"></span>${Store.lang === "zh" ? "已刪減課題（如極坐標，保留參考）" : "Out of Syllabus (e.g. Polar Coord., Reference Only)"}</span>
        </div>

        <div class="table-scroll">
          <table class="matrix-table">
            <thead>
              <tr>
                <th>${t("topicCol")}</th>
                ${years.map((y) => `<th class="${y === 2026 ? "col-2026" : ""}">${y}</th>`).join("")}
                <th>${t("freqCol")}</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr style="background:#f1f5f9;font-weight:800;">
                <td style="text-align:left;padding:8px 12px;">${isA2 ? t("totalRow_a2") : t("totalRow")}</td>
                ${years.map((y) => `<td class="${y === 2026 ? "col-2026" : ""}">35</td>`).join("")}
                <td>525</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderNotesView() {
    const isA2 = state.section === "A2";
    const cats = isA2
      ? [
          { id: "all", label: t("allCategories") },
          { id: "algebra", label: t("cat_algebra") },
          { id: "geometry", label: t("cat_geometry") },
          { id: "stats", label: t("cat_stats") }
        ]
      : [
          { id: "all", label: t("allCategories") },
          { id: "algebra", label: t("cat_algebra") },
          { id: "number", label: t("cat_number") },
          { id: "geometry", label: t("cat_geometry") },
          { id: "stats", label: t("cat_stats") }
        ];
    const topics = getActiveTopics().filter((tp) => state.noteCat === "all" || tp.category === state.noteCat);
    const isZh = Store.lang === "zh";

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${isA2 ? t("notesTitle_a2") : t("notesTitle")}</h2>
            <p class="card-desc">${t("notesSubtitle")}</p>
          </div>
          <button class="btn btn-sm btn-outline no-print" onclick="window.print()">🖨 ${isZh ? "列印溫習重點" : "Print Notes"}</button>
        </div>
        <div class="filter-pills no-print">
          ${cats.map((c) => `
            <button class="pill-btn ${state.noteCat === c.id ? "active" : ""}" data-note-cat="${c.id}">${c.label}</button>
          `).join("")}
        </div>
      </div>

      <div class="notes-grid">
        ${topics.map((tp) => {
          const yearsAppeared = Object.keys(tp.matrix);
          const totalM = Object.values(tp.matrix).reduce((sum, v) => {
            if (typeof v === "number") return sum + v;
            return sum + String(v).split("+").reduce((s2, x) => s2 + (parseInt(x, 10) || 0), 0);
          }, 0);
          const n = tp.notes;
          const formulas = isZh ? n.formulas_zh : n.formulas_en;
          const tips = isZh ? n.tips_zh : n.tips_en;
          const pitfalls = isZh ? n.pitfalls_zh : n.pitfalls_en;
          return `
            <div class="note-card">
              <div class="note-card-head">
                <div style="display:flex;gap:10px;align-items:flex-start;">
                  <span class="note-num">${tp.order}</span>
                  <div>
                    <div style="font-weight:800;font-size:16px;color:var(--navy-900);">${esc(isZh ? tp.zh : tp.en)}</div>
                    <div style="font-size:12px;color:var(--slate-500);">${esc(isZh ? tp.en : tp.zh)} · ${yearsAppeared.length}/15 ${t("appearances")} · ${t("totalMarksLabel")} ${totalM}</div>
                  </div>
                </div>
                <div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                  <button class="btn btn-xs btn-outline" data-jump-rnd-topic="${tp.id}">🎲 ${isZh ? "隨機出題" : "Random Drill"}</button>
                  <button class="btn btn-xs btn-blue" data-jump-topic="${tp.id}" data-jump-year="all">${t("practiceThisTopic")} →</button>
                </div>
              </div>
              <div style="font-size:13.5px;color:var(--slate-700);">${formatRichText(isZh ? n.summary_zh : n.summary_en)}</div>
              <div class="note-section formulas">
                <h4 style="color:var(--blue-600);">${t("coreFormulas")}</h4>
                <ul>${formulas.map((f) => `<li>${formatRichText(f)}</li>`).join("")}</ul>
              </div>
              <div class="note-section tips">
                <h4 style="color:var(--emerald-600);">${t("examTips")}</h4>
                <ul>${tips.map((f) => `<li>${formatRichText(f)}</li>`).join("")}</ul>
              </div>
              <div class="note-section pitfall">
                <h4 style="color:var(--rose-600);">${t("commonPitfalls")}</h4>
                <ul>${pitfalls.map((f) => `<li>${formatRichText(f)}</li>`).join("")}</ul>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function renderPracticeView() {
    const isZh = Store.lang === "zh";
    const list = getFilteredQuestions();
    let current = list.find((q) => q.id === state.selectedQId);
    if (!current && list.length) {
      selectQuestion(list[0]);
      current = list[0];
    }
    const curIndex = current ? list.findIndex((q) => q.id === current.id) : -1;

    const earnedNow = current
      ? (current.rubric || []).reduce((s, r, idx) => s + (state.checkedRubric.includes(idx) ? Number(r.pts || 0) : 0), 0)
      : 0;

    return `
      <div class="card no-print">
        <div class="filter-bar">
          <div>
            <label style="font-size:12px;font-weight:700;color:var(--slate-600);display:block;margin-bottom:4px;">${t("filterTopic")}</label>
            <select id="pf-topic" class="form-control">
              <option value="all">${state.section === "A2" ? (isZh ? "全部 8 個甲二課題" : "All 8 Section A(2) Topics") : t("allTopics")}</option>
              ${getActiveTopics().map((tp) => `
                <option value="${tp.id}" ${state.filterTopic === tp.id ? "selected" : ""}>${tp.order}. ${esc(tp.zh)} (${esc(tp.en)})</option>
              `).join("")}
            </select>
          </div>
          <div>
            <label style="font-size:12px;font-weight:700;color:var(--slate-600);display:block;margin-bottom:4px;">${t("filterYear")}</label>
            <select id="pf-year" class="form-control">
              <option value="all">${t("allYears")}</option>
              ${window.YCKMC_YEARS.map((y) => `
                <option value="${y}" ${String(state.filterYear) === String(y) ? "selected" : ""}>${y} HKDSE${y === 2026 ? " (預留)" : ""}</option>
              `).join("")}
            </select>
          </div>
          <div>
            <label style="font-size:12px;font-weight:700;color:var(--slate-600);display:block;margin-bottom:4px;">${t("filterStatus")}</label>
            <select id="pf-status" class="form-control">
              <option value="all" ${state.filterStatus === "all" ? "selected" : ""}>${t("statusAll")}</option>
              <option value="todo" ${state.filterStatus === "todo" ? "selected" : ""}>${t("statusTodo")}</option>
              <option value="wrong" ${state.filterStatus === "wrong" ? "selected" : ""}>${t("statusWrong")}</option>
              <option value="full" ${state.filterStatus === "full" ? "selected" : ""}>${t("statusFull")}</option>
            </select>
          </div>
          <div style="display:flex;gap:8px;align-items:center;justify-content:flex-end;">
            ${state.mockRunning
              ? `<span class="mock-timer-pill" id="mock-clock">⏱ ${formatClock(state.mockSecondsLeft)}</span>
                 <button class="btn btn-sm btn-danger" data-action="stop-mock">${t("stopMock")}</button>`
              : `<button class="btn btn-sm btn-amber" data-action="start-mock">⏱ ${t("startMock")}</button>`}
          </div>
        </div>
      </div>

      ${list.length === 0 ? `<div class="card" style="text-align:center;padding:40px;color:var(--slate-500);">${t("noQuestionsMatch")}</div>` : `
        <div class="practice-layout">
          <div class="q-sidebar no-print">
            <div style="padding:10px 14px;background:var(--slate-50);border-bottom:1px solid var(--slate-200);font-size:12px;font-weight:700;color:var(--slate-600);">
              ${isZh ? `共 ${list.length} 題` : `${list.length} Questions`}
            </div>
            ${list.map((q) => {
              const att = Store.getAttempt(state.user.username, q.id);
              const tp = getTopicById(q.topicId);
              let badge = `<span class="q-badge badge-slate">${q.marks} ${isZh ? "分" : "m"}</span>`;
              if (q.status === "pending") badge = `<span class="q-badge badge-amber">2026</span>`;
              else if (att) {
                const cls = att.earned_marks >= att.full_marks ? "badge-emerald" : "badge-rose";
                badge = `<span class="q-badge ${cls}">${att.earned_marks}/${att.full_marks}</span>`;
              }
              return `
                <button class="q-list-item ${current && current.id === q.id ? "active" : ""}" data-select-q="${q.id}">
                  <div>
                    <div style="font-weight:700;font-size:13.5px;color:var(--navy-900);display:flex;align-items:center;gap:5px;">
                      <span>${q.year} Q${q.qnum}</span>
                      ${q.outOfSyllabus ? `<span class="q-badge badge-oos" style="font-size:10px;padding:1px 5px;">${isZh ? "已刪減" : "Removed"}</span>` : ""}
                    </div>
                    <div style="font-size:11.5px;color:var(--slate-500);">${esc(topicLabel(tp))}</div>
                  </div>
                  ${badge}
                </button>
              `;
            }).join("")}
          </div>

          <div class="question-paper">
            ${current ? (() => {
              const tp = getTopicById(current.topicId);
              const att = Store.getAttempt(state.user.username, current.id);
              const statusBadge = current.status === "pending"
                ? `<span class="q-badge badge-amber">${t("pendingBadge")}</span>`
                : current.status === "custom"
                  ? `<span class="q-badge badge-blue">${t("customBadge")}</span>`
                  : `<span class="q-badge badge-navy">${t("officialBadge")}</span>`;
              const subBadges = Array.isArray(current.subTopics)
                ? current.subTopics.map((st) => `<span class="q-badge badge-slate">${esc(topicLabel(getTopicById(st.topicId)))} (${st.marks})</span>`).join(" ")
                : "";
              return `
                <div class="q-meta-bar">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span class="q-badge ${current.section === "A2" ? "badge-amber" : "badge-navy"}">${current.section === "A2" ? (isZh ? "甲部(2)" : "Sec A(2)") : (isZh ? "甲部(1)" : "Sec A(1)")}</span>
                    ${statusBadge}
                    <strong style="font-size:17px;color:var(--navy-900);">${current.year} HKDSE · ${t("questionNo").replace("{n}", current.qnum)}</strong>
                    <span class="q-badge badge-blue">${esc(tp.zh)} / ${esc(tp.en)}</span>
                    ${current.outOfSyllabus ? `<span class="q-badge badge-oos">⚠ ${esc(isZh ? (current.outOfSyllabusTag_zh || "已刪減課題") : (current.outOfSyllabusTag_en || "Out of Syllabus"))}</span>` : ""}
                    ${subBadges}
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="q-badge badge-navy" style="font-size:13px;padding:4px 11px;">(${current.marks} ${t("marksUnit")})</span>
                    ${att ? `<span class="q-badge ${att.earned_marks >= att.full_marks ? "badge-emerald" : "badge-amber"}">${isZh ? "已評分" : "Marked"}: ${att.earned_marks}/${att.full_marks}</span>` : ""}
                  </div>
                </div>

                ${current.outOfSyllabus ? `
                  <div class="oos-banner">
                    <strong>⚠ ${isZh ? "課程修訂提示：" : "Curriculum Note:"}</strong>
                    ${isZh
                      ? `本題涉及「<strong>${esc((current.outOfSyllabusTag_zh || "極坐標").replace(/^已刪減課題：/, ""))}</strong>」，屬現行 HKDSE 課程已刪減課題。系統保留此歷屆真題作參考，但於「🎲 隨機甲一組卷」時將不會出現此題型。`
                      : `This question involves <strong>${esc((current.outOfSyllabusTag_en || "Polar Coordinates").replace(/^Out of Syllabus:\s*/i, ""))}</strong>, which has been removed from the current HKDSE syllabus. It is retained here for historical reference and automatically excluded from Random A(1) Paper generation.`}
                  </div>
                ` : ""}

                <div class="q-body">${formatRichText(isZh ? current.question_zh : current.question_en)}</div>

                ${renderQuestionSvg(current.svg)}

                <div class="form-group no-print" style="margin-top:20px;">
                  <label for="q-scratchpad">${t("scratchpadLabel")}</label>
                  <textarea id="q-scratchpad" class="form-control" placeholder="${esc(t("scratchpadPlaceholder"))}">${esc(state.scratchpad)}</textarea>
                </div>

                <div class="no-print" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:14px;">
                  <div style="display:flex;gap:8px;">
                    <button class="btn btn-outline btn-sm" data-action="prev-q" ${curIndex <= 0 ? "disabled" : ""}>← ${t("prevQ")}</button>
                    <button class="btn btn-outline btn-sm" data-action="next-q" ${curIndex >= list.length - 1 ? "disabled" : ""}>${t("nextQ")} →</button>
                  </div>
                  <button class="btn ${state.showScheme ? "btn-outline" : "btn-blue"}" data-action="toggle-scheme">
                    ${state.showScheme ? t("hideSchemeBtn") : "✓ " + t("showSchemeBtn")}
                  </button>
                </div>

                ${state.showScheme ? `
                  <div class="scheme-panel">
                    <h3 style="margin:0 0 10px;font-size:15.5px;color:var(--navy-900);">📘 ${t("officialSolution")}</h3>
                    <div class="solution-box">${formatRichText(isZh ? current.solution_zh : current.solution_en)}</div>
                    ${(isZh ? current.notes_zh : current.notes_en) ? `
                      <div style="background:var(--amber-50);border:1px solid var(--amber-100);border-radius:8px;padding:10px 14px;font-size:13px;color:#92400e;margin-bottom:16px;">
                        <strong>⚠ ${t("examNotesLabel")}：</strong> ${formatRichText(isZh ? current.notes_zh : current.notes_en)}
                      </div>
                    ` : ""}

                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                      <div>
                        <h3 style="margin:0;font-size:15.5px;color:var(--navy-900);">✅ ${t("rubricTitle")}</h3>
                        <p style="margin:3px 0 0;font-size:12.5px;color:var(--slate-500);">${t("rubricTip")}</p>
                      </div>
                      <div style="display:flex;gap:6px;">
                        <button class="btn btn-xs btn-outline" data-action="rubric-all">${t("tickAll")}</button>
                        <button class="btn btn-xs btn-outline" data-action="rubric-clear">${t("clearAll")}</button>
                      </div>
                    </div>

                    <div class="rubric-list">
                      ${(current.rubric || []).map((r, idx) => {
                        const checked = state.checkedRubric.includes(idx);
                        const codeCls = r.code.includes("M") && r.code.includes("A") ? "code-ma" : r.code.includes("M") ? "code-m" : "code-a";
                        return `
                          <label class="rubric-item ${checked ? "checked" : ""}">
                            <input type="checkbox" data-rubric-idx="${idx}" ${checked ? "checked" : ""} />
                            <span class="rubric-code ${codeCls}">${esc(r.code)}</span>
                            <div style="flex:1;font-size:14px;">${formatRichText(isZh ? r.zh : r.en)}</div>
                            <span style="font-size:12px;font-weight:700;color:var(--slate-500);">+${r.pts}</span>
                          </label>
                        `;
                      }).join("")}
                    </div>

                    <div class="self-score-bar">
                      <div>
                        <span style="font-size:13px;opacity:.85;">${t("selfScore")}：</span>
                        <strong style="font-size:22px;margin-left:6px;color:#fde68a;">${Math.min(current.marks, earnedNow)} / ${current.marks}</strong>
                        <span style="font-size:13px;margin-left:4px;">${t("marksUnit")}</span>
                      </div>
                      <button class="btn btn-emerald" data-action="save-attempt">💾 ${t("saveAttempt")}</button>
                    </div>
                  </div>
                ` : ""}
              `;
            })() : ""}
          </div>
        </div>
      `}
    `;
  }

  function renderAnalyticsView() {
    const isZh = Store.lang === "zh";
    const topics = getActiveTopics();
    const stats = computeUserStats(state.user.username, state.section);
    const allQ = Store.getAllQuestions(state.section);
    const qMap = new Map(allQ.map((q) => [q.id, q]));
    const mistakes = stats.attempts
      .filter((a) => a.earned_marks < a.full_marks)
      .sort((a, b) => (a.earned_marks / a.full_marks) - (b.earned_marks / b.full_marks));

    return `
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${t("topicMasteryTitle")} (${state.section === "A2" ? (isZh ? "甲部(2)" : "Section A(2)") : (isZh ? "甲部(1)" : "Section A(1)")})</h2>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t("topicCol")}</th>
                <th>${t("colCompleted")}</th>
                <th>${t("kpi_marks")}</th>
                <th style="width:260px;">${t("colAvgRate")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${topics.map((tp) => {
                const v = stats.byTopic[tp.id] || { earned: 0, full: 0, count: 0 };
                const pct = v.full > 0 ? Math.round((v.earned / v.full) * 100) : 0;
                const barColor = v.count === 0 ? "#cbd5e1" : pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#f43f5e";
                return `
                  <tr>
                    <td><strong>${tp.order}. ${esc(isZh ? tp.zh : tp.en)}</strong> <span style="font-size:12px;color:var(--slate-500);">${esc(isZh ? tp.en : tp.zh)}</span></td>
                    <td>${v.count}</td>
                    <td class="mono">${v.earned} / ${v.full}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px;">
                        <div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:${pct}%;background:${barColor};"></div></div>
                        <span class="mono" style="width:42px;font-weight:700;">${v.count ? pct + "%" : "—"}</span>
                      </div>
                    </td>
                    <td><button class="btn btn-xs btn-outline" data-jump-topic="${tp.id}" data-jump-year="all">${t("practiceThisTopic")}</button></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${t("mistakesTitle")} (${mistakes.length})</h2>
        </div>
        ${mistakes.length === 0 ? `<p style="color:var(--emerald-600);font-weight:600;">🎉 ${t("noMistakes")}</p>` : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${isZh ? "年份 / 題號" : "Year / Q#"}</th>
                  <th>${t("topicCol")}</th>
                  <th>${isZh ? "自評得分" : "Self-Marked"}</th>
                  <th>${isZh ? "作答備註" : "Notes"}</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                ${mistakes.map((m) => {
                  const q = qMap.get(m.question_id);
                  const tp = getTopicById(m.topic_id);
                  return `
                    <tr>
                      <td class="mono"><strong>${m.year} Q${q ? q.qnum : ""}</strong></td>
                      <td>${esc(topicLabel(tp))}</td>
                      <td><span class="q-badge badge-rose">${m.earned_marks} / ${m.full_marks}</span></td>
                      <td style="max-width:280px;font-size:12.5px;color:var(--slate-600);">${esc((m.student_note || "").slice(0, 80))}</td>
                      <td><button class="btn btn-xs btn-blue" data-jump-topic="all" data-jump-year="${m.year}" data-jump-qid="${m.question_id}">${t("retryBtn")} →</button></td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <div class="card no-print" style="max-width:520px;">
        <h3 class="card-title" style="margin-bottom:12px;">🔐 ${t("changePwdTitle")}</h3>
        <form id="change-pwd-form">
          <div class="form-group">
            <label>${t("oldPwd")}</label>
            <input type="password" id="cp-old" class="form-control" required />
          </div>
          <div class="two-col">
            <div class="form-group">
              <label>${t("newPwd")}</label>
              <input type="password" id="cp-new" class="form-control" minlength="4" required />
            </div>
            <div class="form-group">
              <label>${t("confirmPwd")}</label>
              <input type="password" id="cp-confirm" class="form-control" minlength="4" required />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">${t("updatePwdBtn")}</button>
        </form>
      </div>
    `;
  }

  function renderTeacherStudentsView() {
    const teacher = state.user;
    const cls = teacher.class_name || "6A";
    const defaultPrefix = cls.toLowerCase().replace(/[^a-z0-9]/g, "") || "6a";
    const students = Store.getStudentsByTeacher(teacher.username);

    return `
      <div class="card no-print">
        <div class="card-header">
          <div>
            <h2 class="card-title">👩‍🏫 ${t("genTitle")}</h2>
            <p class="card-desc">${t("genSubtitle")}</p>
          </div>
        </div>
        <form id="student-gen-form">
          <div class="three-col">
            <div class="form-group">
              <label>${t("classNameLabel")}</label>
              <input id="gen-class" class="form-control" value="${esc(cls)}" required />
            </div>
            <div class="form-group">
              <label>${t("prefixLabel")}</label>
              <input id="gen-prefix" class="form-control mono" value="${esc(defaultPrefix)}" required />
            </div>
            <div class="form-group">
              <label>${t("studentCountLabel")}</label>
              <input id="gen-count" type="number" min="1" max="60" value="30" class="form-control" required />
            </div>
          </div>
          <div class="three-col">
            <div class="form-group">
              <label>${t("pwdModeLabel")}</label>
              <select id="gen-pwd-mode" class="form-control">
                <option value="uniform" selected>${t("pwdModeUniform")}</option>
                <option value="random">${t("pwdModeRandom")}</option>
              </select>
            </div>
            <div class="form-group">
              <label>${t("uniformPwdLabel")}</label>
              <input id="gen-uniform-pwd" class="form-control mono" value="123456" />
            </div>
            <div class="form-group">
              <label>${t("genModeLabel")}</label>
              <select id="gen-mode" class="form-control">
                <option value="append">${t("genModeAppend")}</option>
                <option value="replace">${t("genModeReplace")}</option>
              </select>
            </div>
          </div>
          <button type="submit" class="btn btn-blue">⚡ ${t("generateBtn")}</button>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${t("rosterTitle")} — ${esc(cls)} (${students.length})</h2>
            <p class="card-desc">${Store.lang === "zh" ? "可直接修改學生姓名；學生首次登入後可自行更改密碼。" : "Edit student names inline; students can change their password after signing in."}</p>
          </div>
          <div class="no-print" style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-amber" data-action="reset-class-123456">🔑 ${Store.lang === "zh" ? "一鍵重設全班密碼為 123456" : "Reset All to 123456"}</button>
            <button class="btn btn-sm btn-outline" onclick="window.print()">🖨 ${t("printRoster")}</button>
            <button class="btn btn-sm btn-emerald" data-action="export-roster-csv">📥 ${t("exportCsv")}</button>
            <button class="btn btn-sm btn-outline" data-action="copy-roster">📋 ${t("copyRoster")}</button>
            <button class="btn btn-sm btn-outline" data-action="export-class-json">💾 ${t("exportClassJson")}</button>
            <label class="btn btn-sm btn-outline" style="cursor:pointer;">
              📤 ${t("importClassJson")}
              <input type="file" id="import-class-file" accept=".json" style="display:none;" />
            </label>
          </div>
        </div>

        ${students.length === 0 ? `<p style="color:var(--slate-500);padding:20px 0;">${t("noStudentsYet")}</p>` : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${t("seatNo")}</th>
                  <th>${t("studentName")}</th>
                  <th>${t("username")}</th>
                  <th>${t("initialPwd")}</th>
                  <th>${t("colCompleted")}</th>
                  <th class="no-print">${t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                ${students.map((s) => {
                  const st = computeUserStats(s.username);
                  return `
                    <tr>
                      <td class="mono">${String(s.seat_no || 0).padStart(2, "0")}</td>
                      <td>
                        <input class="form-control" style="padding:5px 8px;max-width:200px;"
                          value="${esc(s.display_name)}" data-rename-student="${esc(s.username)}" />
                      </td>
                      <td class="mono"><strong>${esc(s.username)}</strong></td>
                      <td class="mono">${s.initial_password ? esc(s.initial_password) : `<span style="color:var(--slate-500);font-size:12px;">(已自訂)</span>`}</td>
                      <td>${st.totalDone} (${st.avgPct}%)</td>
                      <td class="no-print">
                        <div style="display:flex;gap:6px;">
                          <button class="btn btn-xs btn-outline" data-reset-stu="${esc(s.username)}">🔑 ${t("resetPwd")}</button>
                          <button class="btn btn-xs btn-danger" data-del-stu="${esc(s.username)}">${t("deleteBtn")}</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  function renderClassStatsView() {
    const isAdmin = state.user.role === "admin";
    const topics = getActiveTopics();
    const secLabel = state.section === "A2" ? (Store.lang === "zh" ? "甲部(2)" : "Sec A(2)") : (Store.lang === "zh" ? "甲部(1)" : "Sec A(1)");
    const students = isAdmin ? Store.getAllStudents() : Store.getStudentsByTeacher(state.user.username);
    const totalAttempts = students.reduce((s, stu) => s + computeUserStats(stu.username, state.section).totalDone, 0);

    // Aggregate topic mastery across these students
    const topicAgg = {};
    topics.forEach((tp) => { topicAgg[tp.id] = { earned: 0, full: 0, count: 0 }; });
    students.forEach((stu) => {
      const st = computeUserStats(stu.username, state.section);
      Object.entries(st.byTopic).forEach(([tid, v]) => {
        if (topicAgg[tid]) {
          topicAgg[tid].earned += v.earned;
          topicAgg[tid].full += v.full;
          topicAgg[tid].count += v.count;
        }
      });
    });

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📊 ${t("classStatsTitle")} — ${secLabel} ${isAdmin ? "(全級 All Classes)" : "(" + esc(state.user.class_name) + ")"}</h2>
            <p class="card-desc">${students.length} ${Store.lang === "zh" ? "位學生 · 累計作答" : "students · total attempts"} ${totalAttempts}</p>
          </div>
          <button class="btn btn-sm btn-emerald no-print" data-action="export-grades-csv">📥 ${t("exportGradesCsv")}</button>
        </div>

        ${students.length === 0 ? `<p style="color:var(--slate-500);">${t("noStudentsYet")}</p>` : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>班別</th>
                  <th>${t("studentName")}</th>
                  <th>${t("username")}</th>
                  <th>${t("colCompleted")}</th>
                  <th>${t("colAvgRate")}</th>
                  <th>${t("colMock35")}</th>
                  <th>${t("colWeakTopics")}</th>
                </tr>
              </thead>
              <tbody>
                ${students.map((s) => {
                  const st = computeUserStats(s.username);
                  const est35 = st.totalDone ? (Math.round(st.avgPct * 0.35 * 10) / 10).toFixed(1) : "—";
                  const weakHtml = st.weakTopics.length
                    ? st.weakTopics.slice(0, 3).map((tid) => `<span class="q-badge badge-rose" style="margin-right:4px;">${esc(topicLabel(getTopicById(tid)))}</span>`).join("")
                    : `<span style="color:var(--slate-400);">—</span>`;
                  return `
                    <tr>
                      <td><strong>${esc(s.class_name)}</strong></td>
                      <td>${esc(s.display_name)}</td>
                      <td class="mono">${esc(s.username)}</td>
                      <td>${st.totalDone}</td>
                      <td><strong>${st.totalDone ? st.avgPct + "%" : "—"}</strong></td>
                      <td class="mono">${est35}</td>
                      <td>${weakHtml}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:12px;">${Store.lang === "zh" ? `全班／全級 ${topics.length} 個${secLabel}課題平均得分率` : `Group Topic Mastery Across ${topics.length} ${secLabel} Topics`}</h3>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t("topicCol")}</th>
                <th>作答人次</th>
                <th style="width:320px;">${t("colAvgRate")}</th>
              </tr>
            </thead>
            <tbody>
              ${topics.map((tp) => {
                const v = topicAgg[tp.id];
                const pct = v.full > 0 ? Math.round((v.earned / v.full) * 100) : 0;
                const barColor = v.count === 0 ? "#cbd5e1" : pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#f43f5e";
                return `
                  <tr>
                    <td><strong>${tp.order}. ${esc(topicLabel(tp))}</strong></td>
                    <td>${v.count}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px;">
                        <div class="progress-track" style="flex:1;"><div class="progress-fill" style="width:${pct}%;background:${barColor};"></div></div>
                        <span class="mono" style="width:45px;font-weight:700;">${v.count ? pct + "%" : "—"}</span>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminTeachersView() {
    const teachers = Store.getTeachers();
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">👥 ${t("teachersTitle")}</h2>
            <p class="card-desc">${t("teachersSubtitle")}</p>
          </div>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>${t("username")}</th>
                <th>${t("teacherName")}</th>
                <th>${t("assignedClass")}</th>
                <th>${t("studentCountCol")}</th>
                <th>狀態</th>
                <th>重設密碼（留空則不變）</th>
                <th>${t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              ${teachers.map((tc) => {
                const stuCount = Store.getStudentsByTeacher(tc.username).length;
                return `
                  <tr>
                    <td class="mono"><strong>${esc(tc.username)}</strong></td>
                    <td><input class="form-control" id="tc-name-${tc.username}" value="${esc(tc.display_name)}" /></td>
                    <td><input class="form-control" style="max-width:90px;" id="tc-cls-${tc.username}" value="${esc(tc.class_name)}" /></td>
                    <td class="mono"><strong>${stuCount}</strong></td>
                    <td>
                      <select class="form-control" style="max-width:110px;" id="tc-act-${tc.username}">
                        <option value="true" ${tc.active ? "selected" : ""}>${t("statusActive")}</option>
                        <option value="false" ${!tc.active ? "selected" : ""}>${t("statusDisabled")}</option>
                      </select>
                    </td>
                    <td><input class="form-control mono" style="max-width:140px;" id="tc-pwd-${tc.username}" placeholder="${esc(tc.initial_password || "new password")}" /></td>
                    <td>
                      <button class="btn btn-xs btn-blue" data-save-teacher="${tc.username}">${t("saveChanges")}</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="max-width:520px;">
        <h3 class="card-title" style="margin-bottom:12px;">🔐 ${t("changePwdTitle")} (Admin)</h3>
        <form id="change-pwd-form">
          <div class="form-group">
            <label>${t("oldPwd")}</label>
            <input type="password" id="cp-old" class="form-control" required />
          </div>
          <div class="two-col">
            <div class="form-group">
              <label>${t("newPwd")}</label>
              <input type="password" id="cp-new" class="form-control" minlength="4" required />
            </div>
            <div class="form-group">
              <label>${t("confirmPwd")}</label>
              <input type="password" id="cp-confirm" class="form-control" minlength="4" required />
            </div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">${t("updatePwdBtn")}</button>
        </form>
      </div>
    `;
  }

  function renderQBankView() {
    const allQ = Store.getAllQuestions(state.section).filter((q) => {
      if (state.qbank2026Only && q.year !== 2026) return false;
      if (state.qbankSearch) {
        const s = state.qbankSearch.toLowerCase();
        const tp = getTopicById(q.topicId);
        return (
          q.id.toLowerCase().includes(s) ||
          (q.question_zh || "").toLowerCase().includes(s) ||
          (tp.zh + " " + tp.en).toLowerCase().includes(s)
        );
      }
      return true;
    });

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📚 ${t("qbankTitle")}</h2>
            <p class="card-desc">${t("qbankSubtitle")}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer;">
              <input type="checkbox" id="qb-2026-only" ${state.qbank2026Only ? "checked" : ""} />
              ${t("filter2026Only")}
            </label>
            <input id="qb-search" class="form-control" style="width:200px;padding:7px 10px;" placeholder="搜尋年份 / 課題 / 關鍵字…" value="${esc(state.qbankSearch)}" />
            <button class="btn btn-sm btn-blue" data-action="new-question">＋ ${t("addQuestionBtn")}</button>
          </div>
        </div>

        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>年份 / 題號</th>
                <th>${t("topicCol")}</th>
                <th>分數</th>
                <th>狀態</th>
                <th>題目摘要</th>
                <th>${t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              ${allQ.map((q) => {
                const tp = getTopicById(q.topicId);
                const badge = q.status === "pending"
                  ? `<span class="q-badge badge-amber">${t("pendingBadge")}</span>`
                  : q.status === "custom"
                    ? `<span class="q-badge badge-blue">${t("customBadge")}</span>`
                    : `<span class="q-badge badge-emerald">${t("officialBadge")}</span>`;
                return `
                  <tr>
                    <td class="mono">${esc(q.id)}</td>
                    <td class="mono"><strong>${q.year} Q${q.qnum}</strong></td>
                    <td>${esc(topicLabel(tp))}</td>
                    <td class="mono">${q.marks}</td>
                    <td>${badge}${q.outOfSyllabus ? ` <span class="q-badge badge-oos">${Store.lang === "zh" ? "已刪減" : "Removed"}</span>` : ""}</td>
                    <td style="max-width:340px;font-size:12.5px;color:var(--slate-600);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                      ${esc((q.question_zh || "").replace(/\$\$?/g, "").replace(/\\dfrac|\\frac|\\text|\\times|\\le|\\ge|\\angle|\\triangle/g, " ").replace(/\n/g, " ").slice(0, 72))}
                    </td>
                    <td>
                      <button class="btn btn-xs btn-outline" data-edit-q="${esc(q.id)}">✏ ${t("editBtn")}</button>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      </div>

      ${state.editingQuestion ? renderQuestionEditorModal(state.editingQuestion) : ""}
    `;
  }

  function renderQuestionEditorModal(q) {
    const rubric = q.rubric || [];
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="card-header">
            <h2 class="card-title">✏ 編輯試題與評分標準 — ${esc(q.id || "New")}</h2>
            <button class="btn btn-xs btn-outline" data-action="close-qmodal">✕</button>
          </div>
          <form id="q-editor-form">
            <div class="three-col">
              <div class="form-group">
                <label>試題 ID（例如 2026-Q1）</label>
                <input id="qe-id" class="form-control mono" value="${esc(q.id)}" required />
              </div>
              <div class="form-group">
                <label>年份 Year</label>
                <input id="qe-year" type="number" min="2012" max="2035" class="form-control" value="${q.year || 2026}" required />
              </div>
              <div class="form-group">
                <label>題號 Q#</label>
                <input id="qe-qnum" type="number" min="1" max="15" class="form-control" value="${q.qnum || 1}" required />
              </div>
            </div>
            <div class="three-col">
              <div class="form-group">
                <label>課題 Topic</label>
                <select id="qe-topic" class="form-control">
                  ${getActiveTopics().map((tp) => `<option value="${tp.id}" ${q.topicId === tp.id ? "selected" : ""}>${tp.order}. ${esc(tp.zh)} (${esc(tp.en)})</option>`).join("")}
                </select>
              </div>
              <div class="form-group">
                <label>總分 Full Marks</label>
                <input id="qe-marks" type="number" min="1" max="10" class="form-control" value="${q.marks || 3}" required />
              </div>
              <div class="form-group">
                <label>狀態 Status</label>
                <select id="qe-status" class="form-control">
                  <option value="official" ${q.status === "official" ? "selected" : ""}>歷屆真題 (Official)</option>
                  <option value="custom" ${q.status === "custom" ? "selected" : ""}>校本／已更新 (Custom)</option>
                  <option value="pending" ${q.status === "pending" ? "selected" : ""}>2026 預留 (Pending)</option>
                </select>
              </div>
            </div>

            <div class="two-col">
              <div class="form-group">
                <label>中文題目（支援 $LaTeX$）</label>
                <textarea id="qe-qzh" class="form-control" rows="4" required>${esc(q.question_zh)}</textarea>
              </div>
              <div class="form-group">
                <label>English Question (supports $LaTeX$)</label>
                <textarea id="qe-qen" class="form-control" rows="4" required>${esc(q.question_en)}</textarea>
              </div>
            </div>

            <div class="form-group">
              <label>附圖 SVG 代碼（選填，留空則無附圖）</label>
              <textarea id="qe-svg" class="form-control mono" rows="2" placeholder="<svg viewBox='0 0 300 200' class='q-svg'>...</svg>">${esc(q.svg || "")}</textarea>
              ${q.svg ? renderQuestionSvg(q.svg) : ""}
            </div>

            <div class="two-col">
              <div class="form-group">
                <label>中文官方題解（支援 $LaTeX$）</label>
                <textarea id="qe-szh" class="form-control" rows="4" required>${esc(q.solution_zh)}</textarea>
              </div>
              <div class="form-group">
                <label>English Solution (supports $LaTeX$)</label>
                <textarea id="qe-sen" class="form-control" rows="4" required>${esc(q.solution_en)}</textarea>
              </div>
            </div>

            <div class="form-group">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <label style="margin:0;">評分標準細項（1M / 1A / 1M+1A）</label>
                <button type="button" class="btn btn-xs btn-outline" data-action="add-rubric-row">＋ 新增得分項</button>
              </div>
              <div id="qe-rubric-rows" style="display:flex;flex-direction:column;gap:6px;">
                ${rubric.map((r, i) => `
                  <div class="qe-rrow" style="display:grid;grid-template-columns:80px 60px 1fr 1fr 34px;gap:6px;">
                    <input class="form-control mono r-code" value="${esc(r.code)}" placeholder="1M" />
                    <input type="number" min="1" max="5" class="form-control mono r-pts" value="${r.pts}" />
                    <input class="form-control r-zh" value="${esc(r.zh)}" placeholder="中文評分要求" />
                    <input class="form-control r-en" value="${esc(r.en)}" placeholder="English criterion" />
                    <button type="button" class="btn btn-xs btn-danger" data-del-rrow="${i}">×</button>
                  </div>
                `).join("")}
              </div>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
              <button type="button" class="btn btn-outline" data-action="close-qmodal">取消</button>
              <button type="submit" class="btn btn-blue">💾 儲存試題</button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  function renderCloudView() {
    const cfg = Store.getSupabaseConfig() || { url: "", anonKey: "" };
    const sqlSnippet = `-- 在 Supabase -> SQL Editor 貼上執行（或直接開啟專案內的 supabase-schema.sql）
create table if not exists public.yckmc_users (
  username text primary key,
  role text not null check (role in ('admin','teacher','student')),
  display_name text not null,
  class_name text default '',
  teacher_username text default '',
  seat_no integer default 0,
  salt text not null default '',
  iter integer not null default 150000,
  wrapped_key jsonb,
  initial_password text default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.yckmc_attempts (
  id text primary key,
  username text not null references public.yckmc_users(username) on delete cascade,
  question_id text not null, topic_id text not null, year integer not null,
  earned_marks integer not null default 0, full_marks integer not null default 0,
  checked_rubric jsonb not null default '[]'::jsonb, student_note text default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.yckmc_custom_questions (
  id text primary key, year integer not null, qnum integer not null,
  topic_id text not null, marks integer not null, status text not null default 'custom',
  payload jsonb not null, updated_by text default '', updated_at timestamptz not null default now()
);
alter table public.yckmc_users enable row level security;
alter table public.yckmc_attempts enable row level security;
alter table public.yckmc_custom_questions enable row level security;
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.yckmc_users to anon, authenticated;
grant select, insert, update, delete on public.yckmc_attempts to anon, authenticated;
grant select, insert, update, delete on public.yckmc_custom_questions to anon, authenticated;
create policy "yckmc_users_all" on public.yckmc_users for all using (true) with check (true);
create policy "yckmc_attempts_all" on public.yckmc_attempts for all using (true) with check (true);
create policy "yckmc_custom_questions_all" on public.yckmc_custom_questions for all using (true) with check (true);`;

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">☁ ${t("cloudTitle")}</h2>
            <p class="card-desc">${t("cloudSubtitle")}</p>
          </div>
          <span class="q-badge ${Store.isCloudMode() ? "badge-emerald" : "badge-slate"}" style="font-size:13px;padding:5px 12px;">
            ${Store.isCloudMode() ? "✓ " + t("storageCloud") : t("storageLocal")}
          </span>
        </div>

        <form id="sb-config-form">
          <div class="two-col">
            <div class="form-group">
              <label>${t("sbUrlLabel")}</label>
              <input id="sb-url" class="form-control mono" placeholder="https://xxxxxxxx.supabase.co" value="${esc(cfg.url)}" required />
            </div>
            <div class="form-group">
              <label>${t("sbKeyLabel")}</label>
              <input id="sb-key" class="form-control mono" placeholder="eyJhbGciOiJIUzI1NiIs..." value="${esc(cfg.anonKey)}" required />
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="submit" class="btn btn-blue">🔗 ${t("saveAndConnect")}</button>
            ${Store.isCloudMode() ? `
              <button type="button" class="btn btn-emerald" data-action="push-cloud">⬆ ${t("pushLocalToCloud")}</button>
              <button type="button" class="btn btn-outline" data-action="pull-cloud">⬇ ${t("pullCloudToLocal")}</button>
              <button type="button" class="btn btn-danger" data-action="disconnect-cloud">${t("disconnectCloud")}</button>
            ` : ""}
          </div>
        </form>
      </div>

      <div class="card">
        <h3 class="card-title" style="margin-bottom:8px;">💾 ${t("backupTitle")}</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
          <button class="btn btn-outline btn-sm" data-action="export-backup">📥 ${t("exportBackup")}</button>
          <label class="btn btn-outline btn-sm" style="cursor:pointer;">
            📤 ${t("importBackup")}
            <input type="file" id="import-backup-file" accept=".json" style="display:none;" />
          </label>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🛠 ${t("sqlGuideTitle")}</h3>
          <button class="btn btn-xs btn-outline" data-action="copy-sql">📋 ${t("copySql")}</button>
        </div>
        <ol style="font-size:13.5px;color:var(--slate-700);padding-left:20px;margin-top:0;">
          <li>前往 <strong>supabase.com</strong> 免費建立專案（選擇 Singapore / Tokyo 區域，香港連線最快）。</li>
          <li>開啟左側 <strong>SQL Editor</strong>，貼上以下 SQL 腳本並按 <strong>Run</strong> 建立三個資料表。</li>
          <li>於 <strong>Project Settings → API</strong> 複製 <code>Project URL</code> 及 <code>anon public key</code> 貼回上方即可全校跨裝置啟用！</li>
        </ol>
        <pre class="sql-box mono" id="sb-sql-pre">${esc(sqlSnippet)}</pre>
      </div>
    `;
  }

  function generateRandomPaper(mode, customCode, topicId, count) {
    const isA2 = state.section === "A2";
    const RP = isA2 ? window.YCKMC_RandomPaperA2 : window.YCKMC_RandomPaper;
    if (!RP) return;
    const m = mode || state.rndMode || "algo";
    const defaultTid = isA2 ? "a2_polynomials" : "indices";
    const validTopics = new Set(RP.supportedTopics || []);
    const tid = (topicId && validTopics.has(topicId)) ? topicId : (validTopics.has(state.rndTopicId) ? state.rndTopicId : defaultTid);
    const cnt = count ? parseInt(count, 10) : (state.rndCount || (isA2 ? 3 : 5));
    const code = (customCode && customCode.trim()) ? customCode.trim().toUpperCase() : RP.randomPaperCode();
    state.rndMode = m;
    state.rndTopicId = tid;
    state.rndCount = cnt;
    state.rndCode = code;
    if (isA2) {
      if (m === "topic") {
        state.rndPaper = RP.generateTopicDrillPaperA2(code, tid, cnt);
      } else if (m === "past") {
        state.rndPaper = RP.generatePastPaperMixA2(code, Store.getAllQuestions("A2"));
      } else {
        state.rndPaper = RP.generateAlgorithmicPaperA2(code);
      }
    } else {
      if (m === "topic") {
        state.rndPaper = RP.generateTopicDrillPaper(code, tid, cnt);
      } else if (m === "past") {
        state.rndPaper = RP.generatePastPaperMix(code, Store.getAllQuestions("A1"));
      } else {
        state.rndPaper = RP.generateAlgorithmicPaper(code);
      }
    }
    state.rndRevealMap = {};
    state.rndChecked = {};
  }

  function renderRandomPaperView() {
    const isZh = Store.lang === "zh";
    const isA2 = state.section === "A2";
    const activeTopics = getActiveTopics();
    if (!state.rndPaper || (isA2 && state.rndPaper.section !== "A2") || (!isA2 && state.rndPaper.section === "A2")) {
      generateRandomPaper(state.rndMode, "", state.rndTopicId, state.rndCount);
    }
    const paper = state.rndPaper;
    const qs = paper ? paper.questions : [];
    const totalMarks = paper ? paper.totalMarks : 35;
    const isTopicMode = state.rndMode === "topic";
    const activeTopicObj = getTopicById(state.rndTopicId);

    let totalEarned = 0;
    let markedCount = 0;
    qs.forEach((q) => {
      const arr = state.rndChecked[q.id];
      if (arr && arr.length > 0) {
        markedCount++;
        const qEarned = (q.rubric || []).reduce((s, r, idx) => s + (arr.includes(idx) ? Number(r.pts || 0) : 0), 0);
        totalEarned += Math.min(q.marks, qEarned);
      }
    });
    const allRevealed = qs.length > 0 && qs.every((q) => state.rndRevealMap[q.id]);
    const pct = totalMarks > 0 ? Math.round((totalEarned / totalMarks) * 100) : 0;

    return `
      <div class="card no-print">
        <div class="card-header">
          <div>
            <h2 class="card-title">🎲 ${isA2
              ? (isZh ? "HKDSE 卷一甲部(2) 隨機試卷與指定課題出題器" : "HKDSE Paper 1 Section A(2) Random Paper & Topic Drill Generator")
              : (isZh ? "HKDSE 卷一甲部(1) 隨機試卷與指定課題出題器" : "HKDSE Paper 1 Section A(1) Random Paper & Topic Drill Generator")}</h2>
            <p class="card-desc">${isA2
              ? (isZh
                ? "可一鍵生成完整 5 題 35 分甲二模擬卷（Q10–Q14），或選擇「指定甲二課題」針對 8 個課題中任一課題生成全新隨機長題目（每課題涵蓋 3 種不同題型）。老師分享試卷編號即可全班同步同卷！"
                : "Generate a complete 5-question (35-mark) Section A(2) paper (Q10–Q14) OR target any of the 8 Section A(2) topics with fresh randomized long questions. Share Paper Code for instant class sync!")
              : (isZh
                ? "可一鍵生成完整 9 題 35 分甲一模擬卷，或選擇「指定甲一課題」針對 17 個課題中任一課題生成全新隨機練習（已全面排除極坐標）。老師分享試卷編號即可全班同步同卷！"
                : "Generate a complete 9-question (35-mark) Section A(1) paper OR target any of the 17 topics with fresh randomized drills (Polar Coordinates excluded). Share Paper Code for instant class sync!")}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            ${state.mockRunning
              ? `<span class="mock-timer-pill" id="mock-clock">⏱ ${formatClock(state.mockSecondsLeft)}</span>
                 <button class="btn btn-sm btn-danger" data-action="stop-mock">${t("stopMock")}</button>`
              : `<button class="btn btn-sm btn-amber" data-action="rnd-start-timer">⏱ ${isZh ? "35分鐘計時" : "35-Min Timer"}</button>`}
          </div>
        </div>

        <div class="three-col" style="align-items:end;margin-bottom:14px;">
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "出題模式" : "Generation Mode"}</label>
            <select id="rnd-mode-sel" class="form-control">
              <option value="algo" ${state.rndMode === "algo" ? "selected" : ""}>${isA2
                ? (isZh ? "✨ 全新隨機參數完整甲二卷（5題 · 35分）" : "✨ Fresh Complete A(2) Paper (5 Qs · 35m)")
                : (isZh ? "✨ 全新隨機參數完整甲一卷（9題 · 35分）" : "✨ Fresh Complete A(1) Paper (9 Qs · 35m)")}</option>
              <option value="past" ${state.rndMode === "past" ? "selected" : ""}>${isA2
                ? (isZh ? "📚 2012–2025 歷屆甲二真題隨機組卷（5題 · 35分）" : "📚 2012–2025 Past A(2) Mix (5 Qs · 35m)")
                : (isZh ? "📚 2012–2025 歷屆真題隨機組卷（9題 · 35分）" : "📚 2012–2025 Past-Paper Mix (9 Qs · 35m)")}</option>
              <option value="topic" ${state.rndMode === "topic" ? "selected" : ""}>${isA2
                ? (isZh ? "🎯 指定甲二課題隨機操練（自選 8 課題）" : "🎯 Specific A(2) Topic Drill (All 8 Topics)")
                : (isZh ? "🎯 指定甲一課題隨機操練（自選 17 課題）" : "🎯 Specific Topic Random Drill (All 17 Topics)")}</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "試卷編號（全班同步用 Paper Code）" : "Paper Code (for Class Sync)"}</label>
            <div style="display:flex;gap:6px;">
              <input id="rnd-code-inp" class="form-control mono" value="${esc(paper.code)}" placeholder="${isA2 ? "A2-48291" : "YCK-48291"}" />
              <button class="btn btn-sm btn-outline" data-action="rnd-load-code">${isZh ? "載入" : "Load"}</button>
              <button class="btn btn-sm btn-outline" data-action="rnd-copy-code" title="Copy">📋</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-blue" style="flex:1;" data-action="rnd-new-paper">🎲 ${isTopicMode
              ? (isZh ? "隨機生成全新課題練習" : "Generate Fresh Topic Set")
              : (isZh ? "隨機生成全新 35 分卷" : "Generate New 35-Mark Paper")}</button>
          </div>
        </div>

        ${isTopicMode ? `
          <div class="two-col" style="background:var(--blue-50);border:1px solid var(--blue-100);border-radius:10px;padding:12px 14px;margin-bottom:14px;">
            <div class="form-group" style="margin-bottom:0;">
              <label>🎯 ${isA2
                ? (isZh ? "選擇指定甲二課題（8 課題全支援）" : "Select Specific Section A(2) Topic (All 8 Topics)")
                : (isZh ? "選擇指定甲一課題（17 課題全支援）" : "Select Specific Section A(1) Topic (All 17 Topics)")}</label>
              <select id="rnd-topic-sel" class="form-control">
                ${activeTopics.map((tp) => `
                  <option value="${tp.id}" ${state.rndTopicId === tp.id ? "selected" : ""}>${tp.order}. ${esc(tp.zh)} (${esc(tp.en)})${tp.id === "coord_geo" ? (isZh ? " — 僅直角坐標" : " — Rect. Only") : ""}</option>
                `).join("")}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label>${isZh ? "生成題數" : "Number of Questions"}</label>
              <select id="rnd-count-sel" class="form-control">
                ${(isA2 ? [1, 3, 5, 8] : [1, 3, 5, 8, 10]).map((c) => `
                  <option value="${c}" ${Number(state.rndCount) === c ? "selected" : ""}>${c} ${isZh ? "題" : (c === 1 ? "Question" : "Questions")}</option>
                `).join("")}
              </select>
            </div>
          </div>
        ` : ""}

        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--slate-200);align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-outline" data-action="rnd-print-q">🖨 ${isZh ? "列印純試題卷（不含答案）" : "Print Question Paper"}</button>
            <button class="btn btn-sm btn-outline" data-action="rnd-print-ms">🖨 ${isZh ? "列印評卷參考（含1M/1A）" : "Print Marking Scheme"}</button>
            <button class="btn btn-sm btn-outline" data-action="rnd-toggle-all">${allRevealed ? (isZh ? "🙈 隱藏全部題解" : "🙈 Hide All Solutions") : (isZh ? "👁 顯示全部題解與評分標準" : "👁 Show All Solutions & Rubrics")}</button>
          </div>
          <span class="q-badge badge-navy" style="font-size:13px;padding:5px 12px;">
            ${isTopicMode ? `${esc(topicLabel(activeTopicObj))} · ` : ""}${isZh ? `共 ${qs.length} 題 · 總分 ${totalMarks} 分` : `${qs.length} Questions · ${totalMarks} Marks`} · <span class="mono">${esc(paper.code)}</span>
          </span>
        </div>
      </div>

      <!-- Printable Official Exam Header (visible when printing) -->
      <div class="print-exam-header">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;">
          <div>
            <div style="font-size:18px;font-weight:800;color:#0f294a;">${t("schoolName")} · ${isZh ? "數學科" : "Mathematics Department"}</div>
            <div style="font-size:14px;font-weight:700;margin-top:2px;">${isTopicMode
              ? (isZh ? `HKDSE 試卷一${isA2 ? "甲部(2)" : "甲部(1)"} 指定課題隨機操練：${esc(activeTopicObj.zh)}（${qs.length} 題 · 總分 ${totalMarks} 分）` : `HKDSE Paper 1 Section ${isA2 ? "A(2)" : "A(1)"} Topic Drill: ${esc(activeTopicObj.en)} (${qs.length} Qs · ${totalMarks} Marks)`)
              : (isZh ? `HKDSE 試卷一${isA2 ? "甲部(2)" : "甲部(1)"} 隨機操練卷（35 分 · 建議時限 35 分鐘）` : `HKDSE Paper 1 Section ${isA2 ? "A(2)" : "A(1)"} Practice Paper (35 Marks · 35 Mins)`)}</div>
          </div>
          <div class="mono" style="text-align:right;font-size:12.5px;">
            <div><strong>Paper Code:</strong> ${esc(paper.code)}</div>
            <div><strong>Mode:</strong> ${paper.mode === "past" ? "Past-Paper Mix" : paper.mode === "topic" ? `Topic: ${activeTopicObj.en}` : "Algorithmic Set"}</div>
          </div>
        </div>
        <div style="display:flex;gap:24px;margin-top:12px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:13px;">
          <span>${isZh ? "姓名 Name：" : "Name:"} ____________________</span>
          <span>${isZh ? "班別 Class：" : "Class:"} ______</span>
          <span>${isZh ? "學號 No.：" : "No.:"} ____</span>
          <span>${isZh ? "得分 Marks：" : "Marks:"} _____ / ${totalMarks}</span>
        </div>
      </div>

      ${qs.map((q) => {
        const tp = getTopicById(q.topicId);
        const revealed = !!state.rndRevealMap[q.id];
        const checkedArr = state.rndChecked[q.id] || [];
        const qEarned = (q.rubric || []).reduce((s, r, idx) => s + (checkedArr.includes(idx) ? Number(r.pts || 0) : 0), 0);
        return `
          <div class="rnd-paper-card">
            <div class="q-meta-bar" style="margin-bottom:14px;padding-bottom:10px;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="q-badge badge-navy" style="font-size:13px;">Q${q.qnum}</span>
                <span class="q-badge badge-blue">${esc(tp.zh)} / ${esc(tp.en)}</span>
                ${revealed && q.origYear ? `<span class="q-badge badge-slate no-print">${q.origYear} HKDSE Q${q.origQnum}</span>` : ""}
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="q-badge badge-amber">(${q.marks} ${t("marksUnit")})</span>
                ${checkedArr.length > 0 ? `<span class="q-badge ${qEarned >= q.marks ? "badge-emerald" : "badge-rose"} no-print">${qEarned}/${q.marks}</span>` : ""}
              </div>
            </div>

            <div class="q-body">${formatRichText(isZh ? q.question_zh : q.question_en)}</div>
            ${renderQuestionSvg(q.svg)}
            <div class="rnd-working-space"></div>

            <div class="no-print" style="margin-top:14px;display:flex;justify-content:flex-end;">
              <button class="btn btn-xs ${revealed ? "btn-outline" : "btn-blue"}" data-rnd-toggle="${q.id}">
                ${revealed ? (isZh ? "隱藏題解與自評" : "Hide Solution & Rubric") : (isZh ? "✓ 顯示題解與 1M/1A 自評" : "✓ Show Solution & 1M/1A Rubric")}
              </button>
            </div>

            ${revealed ? `
              <div class="scheme-panel rnd-scheme-wrap" style="margin-top:14px;padding-top:14px;">
                <div class="solution-box" style="margin-bottom:12px;">${formatRichText(isZh ? q.solution_zh : q.solution_en)}</div>
                <div class="rubric-list no-print" style="margin:8px 0 0;">
                  ${(q.rubric || []).map((r, idx) => {
                    const checked = checkedArr.includes(idx);
                    const codeCls = r.code.includes("M") && r.code.includes("A") ? "code-ma" : r.code.includes("M") ? "code-m" : "code-a";
                    return `
                      <label class="rubric-item ${checked ? "checked" : ""}" style="padding:8px 12px;">
                        <input type="checkbox" data-rnd-q="${q.id}" data-rnd-idx="${idx}" ${checked ? "checked" : ""} />
                        <span class="rubric-code ${codeCls}">${esc(r.code)}</span>
                        <div style="flex:1;font-size:13.5px;">${formatRichText(isZh ? r.zh : r.en)}</div>
                        <span style="font-size:12px;font-weight:700;color:var(--slate-500);">+${r.pts}</span>
                      </label>
                    `;
                  }).join("")}
                </div>
              </div>
            ` : ""}
          </div>
        `;
      }).join("")}

      <div class="rnd-score-banner no-print">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <span>${isZh ? "本卷即時自評總分：" : "Paper Self-Marked Total:"}</span>
          <strong style="font-size:22px;color:#fde68a;">${totalEarned} / ${totalMarks} ${t("marksUnit")}</strong>
          <span class="q-badge" style="background:rgba(255,255,255,0.16);color:#fff;">${pct}%</span>
          <span style="font-size:12.5px;opacity:.8;">(${isZh ? `已核對 ${markedCount}/${qs.length} 題` : `${markedCount}/${qs.length} marked`})</span>
        </div>
        <button class="btn btn-sm btn-emerald" data-action="rnd-new-paper">🎲 ${isZh ? "再生成一份新卷" : "Generate Another Paper"}</button>
      </div>
    `;
  }

  function getAdminFilteredAccounts() {
    const q = (state.admSearch || "").trim().toLowerCase();
    return Store.users
      .filter((u) => {
        if (u.role === "admin" || isGuestUser(u)) return false;
        if (state.admRoleFilter === "student" && u.role !== "student") return false;
        if (state.admClassFilter !== "all" && (u.class_name || "") !== state.admClassFilter) return false;
        if (q) {
          const hay = `${u.username} ${u.display_name} ${u.class_name}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.role !== b.role) return a.role === "teacher" ? -1 : 1;
        const cCmp = (a.class_name || "").localeCompare(b.class_name || "");
        if (cCmp !== 0) return cCmp;
        return (a.seat_no || 0) - (b.seat_no || 0) || a.username.localeCompare(b.username);
      });
  }

  function renderAdminAccountsView() {
    const isZh = Store.lang === "zh";
    const allClasses = Array.from(new Set(Store.users.filter((u) => u.role !== "admin" && !isGuestUser(u) && u.class_name).map((u) => u.class_name))).sort();
    const list = getAdminFilteredAccounts();
    const existingSet = new Set(Store.users.map((u) => u.username));
    state.admSelected = state.admSelected.filter((u) => existingSet.has(u));
    const selSet = new Set(state.admSelected);

    const visibleSelectedCount = list.filter((u) => selSet.has(u.username)).length;
    const allVisibleSelected = list.length > 0 && visibleSelectedCount === list.length;
    const selectedStudentNames = state.admSelected.filter((uname) => {
      const u = Store.users.find((x) => x.username === uname);
      return u && u.role === "student";
    });
    const visibleStudentNames = list.filter((u) => u.role === "student").map((u) => u.username);

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🎓 ${isZh ? "全級戶口批量管理（多選刪除 & 統一修改學生密碼）" : "Batch Account Management (Multi-Select Delete & Uniform Student Password)"}</h2>
            <p class="card-desc">${isZh
              ? "系統管理員可按班別篩選、勾選多個戶口批量刪除，或將已選學生／整個班別／全級學生密碼統一重設為指定密碼（自動 AES-256 重新加密）。"
              : "Filter by class, select multiple accounts to batch delete, or uniformly update student passwords with automatic AES-256 key re-wrapping."}</p>
          </div>
          <span class="q-badge badge-navy" style="font-size:13px;padding:5px 12px;">
            ${isZh ? `共 ${list.length} 個符合戶口 · 已選取 ${state.admSelected.length} 個` : `${list.length} shown · ${state.admSelected.length} selected`}
          </span>
        </div>

        <div class="three-col" style="margin-bottom:14px;">
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "戶口類型" : "Account Type"}</label>
            <select id="adm-role-filter" class="form-control">
              <option value="student" ${state.admRoleFilter === "student" ? "selected" : ""}>${isZh ? "僅學生戶口（預設）" : "Students Only (Default)"}</option>
              <option value="all" ${state.admRoleFilter === "all" ? "selected" : ""}>${isZh ? "全部戶口（含科任老師）" : "All Accounts (incl. Teachers)"}</option>
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "班別篩選" : "Filter by Class"}</label>
            <select id="adm-class-filter" class="form-control">
              <option value="all">${isZh ? "全部班別 (5A–5D, 6A–6E)" : "All Classes (5A–5D, 6A–6E)"}</option>
              ${allClasses.map((c) => `<option value="${esc(c)}" ${state.admClassFilter === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "搜尋帳號或姓名" : "Search Username / Name"}</label>
            <input id="adm-acc-search" class="form-control" value="${esc(state.admSearch)}" placeholder="${isZh ? "例如 5a01、6a01 或 5B…" : "e.g. 5a01, 6a01 or 5B..."}" />
          </div>
        </div>

        <!-- Uniform Student Password Panel -->
        <div style="background:var(--blue-50);border:1px solid var(--blue-100);border-radius:10px;padding:14px 16px;margin-bottom:14px;">
          <div style="font-weight:700;font-size:13.5px;color:var(--navy-900);margin-bottom:10px;">
            🔑 ${isZh ? "統一修改學生戶口密碼" : "Uniformly Update Student Passwords"}
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <input id="adm-uniform-pwd" class="form-control mono" style="max-width:210px;" value="${esc(state.admNewPwd)}" placeholder="${isZh ? "輸入新統一密碼（至少4位）" : "New password (min 4 chars)"}" />
            <button class="btn btn-sm btn-blue" data-action="adm-pwd-selected" ${selectedStudentNames.length === 0 ? "disabled" : ""}>
              🔑 ${isZh ? `修改已選學生密碼 (${selectedStudentNames.length})` : `Update Selected Students (${selectedStudentNames.length})`}
            </button>
            <button class="btn btn-sm btn-amber" data-action="adm-pwd-filtered" ${visibleStudentNames.length === 0 ? "disabled" : ""}>
              🔑 ${isZh
                ? (state.admClassFilter === "all" && !state.admSearch ? `統一修改全級所有學生密碼 (${visibleStudentNames.length})` : `統一修改目前篩選學生密碼 (${visibleStudentNames.length})`)
                : `Update All Filtered Students (${visibleStudentNames.length})`}
            </button>
          </div>
        </div>

        <!-- Multi-Select & Batch Delete Bar -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:10px;border-top:1px solid var(--slate-200);">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button class="btn btn-xs btn-outline" data-action="adm-select-all-vis">☑ ${isZh ? `全選目前顯示 (${list.length})` : `Select All Visible (${list.length})`}</button>
            <button class="btn btn-xs btn-outline" data-action="adm-clear-sel" ${state.admSelected.length === 0 ? "disabled" : ""}>${isZh ? "清除選取" : "Clear Selection"}</button>
          </div>
          <button class="btn btn-sm btn-danger" data-action="adm-batch-delete" ${state.admSelected.length === 0 ? "disabled" : ""}>
            🗑 ${isZh ? `批量刪除已選戶口 (${state.admSelected.length})` : `Delete Selected Accounts (${state.admSelected.length})`}
          </button>
        </div>
      </div>

      <div class="card">
        ${list.length === 0 ? `<p style="color:var(--slate-500);padding:16px 0;">${isZh ? "沒有符合條件的戶口。" : "No matching accounts."}</p>` : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:42px;text-align:center;">
                    <input type="checkbox" id="adm-check-all" ${allVisibleSelected ? "checked" : ""} style="width:16px;height:16px;cursor:pointer;" />
                  </th>
                  <th>${isZh ? "角色" : "Role"}</th>
                  <th>${isZh ? "班別" : "Class"}</th>
                  <th>${t("username")}</th>
                  <th>${t("studentName")}</th>
                  <th>${isZh ? "密碼紀錄" : "Password"}</th>
                  <th>${t("colCompleted")}</th>
                  <th>${t("actions")}</th>
                </tr>
              </thead>
              <tbody>
                ${list.map((u) => {
                  const checked = selSet.has(u.username);
                  const st = u.role === "student" ? computeUserStats(u.username) : null;
                  const roleTag = u.role === "teacher"
                    ? `<span class="role-tag role-teacher">${t("role_teacher")}</span>`
                    : `<span class="role-tag role-student">${t("role_student")}</span>`;
                  return `
                    <tr style="${checked ? "background:#eff6ff;" : ""}">
                      <td style="text-align:center;">
                        <input type="checkbox" data-adm-chk="${esc(u.username)}" ${checked ? "checked" : ""} style="width:16px;height:16px;cursor:pointer;" />
                      </td>
                      <td>${roleTag}</td>
                      <td><strong>${esc(u.class_name || "—")}</strong></td>
                      <td class="mono"><strong>${esc(u.username)}</strong></td>
                      <td>
                        <input class="form-control" style="padding:5px 8px;max-width:185px;"
                          value="${esc(u.display_name)}" data-rename-student="${esc(u.username)}" />
                      </td>
                      <td class="mono" style="font-size:12.5px;">${u.initial_password ? esc(u.initial_password) : `<span style="color:var(--slate-500);">(已加密)</span>`}</td>
                      <td>${st ? `${st.totalDone} (${st.avgPct}%)` : "—"}</td>
                      <td>
                        <button class="btn btn-xs btn-danger" data-del-stu="${esc(u.username)}">${t("deleteBtn")}</button>
                      </td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  // ==================== STUDENT USAGE MONITOR ====================
  function formatDuration(sec, isZh) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    if (s === 0) return isZh ? "0 分鐘" : "0m";
    if (s < 60) return isZh ? "< 1 分鐘" : "<1m";
    const mins = Math.round(s / 60);
    if (mins < 60) return isZh ? `${mins} 分鐘` : `${mins}m`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return isZh ? (rem ? `${hrs} 小時 ${rem} 分` : `${hrs} 小時`) : (rem ? `${hrs}h ${rem}m` : `${hrs}h`);
  }

  function formatRelativeTime(isoStr, isZh) {
    if (!isoStr) return isZh ? "從未登入" : "Never";
    const dt = new Date(isoStr);
    if (isNaN(dt.getTime())) return isZh ? "從未登入" : "Never";
    const now = new Date();
    const diffMs = now.getTime() - dt.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const hhmm = `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
    const sameDay = dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth() && dt.getDate() === now.getDate();
    if (diffMin < 2) return isZh ? "剛剛" : "Just now";
    if (sameDay) return isZh ? `今天 ${hhmm}` : `Today ${hhmm}`;
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays <= 1) return isZh ? `昨天 ${hhmm}` : `Yesterday ${hhmm}`;
    if (diffDays <= 7) return isZh ? `${diffDays} 日前` : `${diffDays}d ago`;
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  }

  function formatTabLabel(sec, tab, isZh) {
    if (!tab) return "—";
    const sTxt = sec === "A2" ? (isZh ? "甲二" : "A2") : (isZh ? "甲一" : "A1");
    const mapZh = { matrix: "矩陣總覽", notes: "溫習重點", formulae: "公式表", practice: "試題操練", random: "隨機組卷", analytics: "錯題分析" };
    const mapEn = { matrix: "Matrix", notes: "Notes", formulae: "Formulae", practice: "Practice", random: "Random", analytics: "Analytics" };
    const tTxt = (isZh ? mapZh[tab] : mapEn[tab]) || tab;
    return `${sTxt} · ${tTxt}`;
  }

  function getMonitorStudentRows() {
    const isAdmin = state.user.role === "admin";
    const allStudents = isAdmin ? Store.getAllStudents() : Store.getStudentsByTeacher(state.user.username);
    const nowMs = Date.now();
    const sevenDaysMs = 7 * 86400000;
    return allStudents.map((s) => {
      const usage = Store.getUsage(s.username);
      const a1 = computeUserStats(s.username, "A1");
      const a2 = computeUserStats(s.username, "A2");
      const totalAtt = a1.totalDone + a2.totalDone;
      const totalFull = a1.full + a2.full;
      const totalEarned = a1.earned + a2.earned;
      const overallPct = totalFull > 0 ? Math.round((totalEarned / totalFull) * 100) : 0;
      const lastIso = usage.last_active_at || usage.last_login_at || "";
      const lastMs = lastIso ? new Date(lastIso).getTime() : 0;
      const hasUsed = Boolean(lastMs > 0 || usage.login_count > 0 || totalAtt > 0 || usage.random_count > 0);
      const status = !hasUsed ? "never" : (nowMs - lastMs <= sevenDaysMs ? "active7d" : "stale");
      return {
        student: s,
        usage,
        a1,
        a2,
        totalAtt,
        overallPct,
        lastIso,
        lastMs,
        hasUsed,
        status
      };
    });
  }

  function renderMonitorView() {
    const isZh = Store.lang === "zh";
    const isAdmin = state.user.role === "admin";
    const allRows = getMonitorStudentRows();
    const classList = Array.from(new Set(allRows.map((r) => r.student.class_name).filter(Boolean))).sort();

    // Class-scoped base rows (Admin can filter by class; Teacher already sees their own class)
    const scopedRows = (isAdmin && state.monClass !== "all")
      ? allRows.filter((r) => r.student.class_name === state.monClass)
      : allRows;

    const totalStu = scopedRows.length;
    const usedCount = scopedRows.filter((r) => r.hasUsed).length;
    const active7dCount = scopedRows.filter((r) => r.status === "active7d").length;
    const staleCount = scopedRows.filter((r) => r.status === "stale").length;
    const neverRows = scopedRows.filter((r) => r.status === "never");
    const activeRate = totalStu > 0 ? Math.round((usedCount / totalStu) * 100) : 0;
    const totalSecAll = scopedRows.reduce((s, r) => s + (Number(r.usage.total_active_sec) || 0), 0);
    const avgSecUsed = usedCount > 0 ? Math.round(totalSecAll / usedCount) : 0;
    const totalPastAtt = scopedRows.reduce((s, r) => s + r.totalAtt, 0);
    const totalRandAll = scopedRows.reduce((s, r) => s + (Number(r.usage.random_count) || 0), 0);

    // 7-Day Daily Active Students Trend
    const last7Days = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(Date.now() - d * 86400000);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      const lbl = `${dt.getMonth() + 1}/${dt.getDate()}`;
      let activeStuCount = 0;
      scopedRows.forEach((r) => {
        if (r.usage.daily && r.usage.daily[key]) activeStuCount++;
      });
      last7Days.push({ key, lbl, count: activeStuCount });
    }
    const maxDayCount = Math.max(1, ...last7Days.map((x) => x.count));

    // Apply status + search + sort
    let filtered = scopedRows.filter((r) => {
      if (state.monStatus !== "all" && r.status !== state.monStatus) return false;
      if (state.monSearch) {
        const q = state.monSearch.toLowerCase();
        if (
          !r.student.username.toLowerCase().includes(q) &&
          !(r.student.display_name || "").toLowerCase().includes(q) &&
          !(r.student.class_name || "").toLowerCase().includes(q)
        ) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (state.monSort === "time") return (b.usage.total_active_sec || 0) - (a.usage.total_active_sec || 0);
      if (state.monSort === "attempts") return (b.totalAtt + (b.usage.random_count || 0)) - (a.totalAtt + (a.usage.random_count || 0));
      if (state.monSort === "seat") {
        return (a.student.class_name || "").localeCompare(b.student.class_name || "") || (a.student.seat_no || 0) - (b.student.seat_no || 0);
      }
      // default: last_active desc, then class/seat asc
      if (b.lastMs !== a.lastMs) return b.lastMs - a.lastMs;
      return (a.student.class_name || "").localeCompare(b.student.class_name || "") || (a.student.seat_no || 0) - (b.student.seat_no || 0);
    });

    const scopeTitle = isAdmin
      ? (state.monClass === "all" ? (isZh ? "全級所有班別" : "All Classes") : state.monClass)
      : esc(state.user.class_name || "");

    return `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${isZh ? "曾使用學生 / 使用率" : "Active Students / Rate"}</div>
          <div class="kpi-val" style="color:var(--emerald-600);">${usedCount} <span style="font-size:15px;color:var(--slate-500);font-weight:600;">/ ${totalStu} (${activeRate}%)</span></div>
          <div class="kpi-sub">${isZh ? `🟢 近 7 日活躍：${active7dCount} 人` : `🟢 Active last 7d: ${active7dCount}`}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${isZh ? "需跟進學生" : "Needs Follow-Up"}</div>
          <div class="kpi-val" style="color:${neverRows.length > 0 ? "var(--rose-600)" : "var(--emerald-600)"};">${neverRows.length} <span style="font-size:14px;color:var(--slate-500);font-weight:600;">${isZh ? "人從未登入" : "never logged in"}</span></div>
          <div class="kpi-sub">${isZh ? `🟡 超過 7 日未登入：${staleCount} 人` : `🟡 >7d inactive: ${staleCount}`}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${isZh ? "累計在線學習時長" : "Total Active Study Time"}</div>
          <div class="kpi-val">${formatDuration(totalSecAll, isZh)}</div>
          <div class="kpi-sub">${isZh ? `活躍學生人均：${formatDuration(avgSecUsed, isZh)}` : `Avg per active: ${formatDuration(avgSecUsed, isZh)}`}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${isZh ? "總操練活動量" : "Total Practice Volume"}</div>
          <div class="kpi-val">${totalPastAtt + totalRandAll}</div>
          <div class="kpi-sub">${isZh ? `歷屆真題 ${totalPastAtt} 題 · 隨機組卷 ${totalRandAll} 份` : `Past Qs: ${totalPastAtt} · Random: ${totalRandAll}`}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📡 ${isZh ? `學生使用情況監察（${scopeTitle}）` : `Student Usage Monitor (${scopeTitle})`}</h2>
            <p class="card-desc">${isZh
              ? "自動記錄學生登入次數、最後活躍時間、實際在線學習時長（含閒置暫停機制）、甲一／甲二真題進度及隨機組卷次數，並即時同步至 Supabase 雲端。"
              : "Automatically tracks logins, last active time, idle-aware active study duration, Section A(1)/A(2) past-paper attempts, and random drills via Supabase Cloud."}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${Store.isCloudMode() ? `<button class="btn btn-sm btn-outline no-print" data-action="pull-cloud">🔄 ${isZh ? "刷新雲端數據" : "Refresh Cloud"}</button>` : ""}
            <button class="btn btn-sm btn-emerald no-print" data-action="export-monitor-csv">📥 ${isZh ? "匯出使用監察 CSV" : "Export Usage CSV"}</button>
          </div>
        </div>

        <div style="margin-bottom:16px;">
          <div style="font-size:12.5px;font-weight:700;color:var(--slate-600);margin-bottom:6px;">
            📈 ${isZh ? "近 7 日每日活躍學生人數趨勢" : "Daily Active Students (Last 7 Days)"}
          </div>
          <div class="usage-chart">
            ${last7Days.map((d) => {
              const hPct = Math.round((d.count / maxDayCount) * 100);
              return `
                <div class="usage-bar-col">
                  <span class="usage-bar-val">${d.count}</span>
                  <div class="usage-bar-track">
                    <div class="usage-bar-fill" style="height:${d.count > 0 ? Math.max(10, hPct) : 0}%;"></div>
                  </div>
                  <span class="usage-bar-lbl">${d.lbl}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        ${neverRows.length > 0 && state.monStatus !== "active7d" ? `
          <div class="alert-warn-box">
            <strong>🔔 ${isZh ? `尚未登入提醒（共 ${neverRows.length} 人）：` : `Never Logged In (${neverRows.length}):`}</strong>
            ${neverRows.slice(0, 12).map((r) => `<span class="mono" style="margin-right:6px;">${esc(r.student.display_name)}(${esc(r.student.username)})</span>`).join("")}
            ${neverRows.length > 12 ? (isZh ? `……等共 ${neverRows.length} 人（可於下方篩選「🔴 從未登入」查看完整名單）` : `... (${neverRows.length} total)`) : ""}
          </div>
        ` : ""}

        <div class="${isAdmin ? "three-col" : "three-col"}" style="margin-bottom:14px;">
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "活躍狀態篩選" : "Activity Status"}</label>
            <select id="mon-status-sel" class="form-control">
              <option value="all" ${state.monStatus === "all" ? "selected" : ""}>${isZh ? `全部學生 (${totalStu})` : `All Students (${totalStu})`}</option>
              <option value="active7d" ${state.monStatus === "active7d" ? "selected" : ""}>${isZh ? `🟢 近 7 日活躍 (${active7dCount})` : `🟢 Active 7d (${active7dCount})`}</option>
              <option value="stale" ${state.monStatus === "stale" ? "selected" : ""}>${isZh ? `🟡 超過 7 日未登入 (${staleCount})` : `🟡 Inactive >7d (${staleCount})`}</option>
              <option value="never" ${state.monStatus === "never" ? "selected" : ""}>${isZh ? `🔴 從未登入 (${neverRows.length})` : `🔴 Never Logged In (${neverRows.length})`}</option>
            </select>
          </div>
          ${isAdmin ? `
            <div class="form-group" style="margin-bottom:0;">
              <label>${isZh ? "班別篩選" : "Filter by Class"}</label>
              <select id="mon-class-sel" class="form-control">
                <option value="all">${isZh ? "全部班別" : "All Classes"}</option>
                ${classList.map((c) => `<option value="${esc(c)}" ${state.monClass === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
              </select>
            </div>
          ` : `
            <div class="form-group" style="margin-bottom:0;">
              <label>${isZh ? "排序方式" : "Sort By"}</label>
              <select id="mon-sort-sel" class="form-control">
                <option value="last_active" ${state.monSort === "last_active" ? "selected" : ""}>${isZh ? "最近活躍時間（最新優先）" : "Last Active (Recent First)"}</option>
                <option value="seat" ${state.monSort === "seat" ? "selected" : ""}>${isZh ? "班別及學號順序" : "Class & Seat No."}</option>
                <option value="time" ${state.monSort === "time" ? "selected" : ""}>${isZh ? "累計在線時長（最高優先）" : "Study Time (Highest)"}</option>
                <option value="attempts" ${state.monSort === "attempts" ? "selected" : ""}>${isZh ? "總操練量（最多優先）" : "Total Practice (Highest)"}</option>
              </select>
            </div>
          `}
          <div class="form-group" style="margin-bottom:0;">
            <label>${isZh ? "搜尋學生姓名或帳號" : "Search Student"}</label>
            <input id="mon-search-inp" class="form-control" value="${esc(state.monSearch)}" placeholder="${isZh ? "例如 6a01、5A…" : "e.g. 6a01, 5A..."}" />
          </div>
        </div>

        ${isAdmin ? `
          <div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <label style="font-size:12.5px;font-weight:700;color:var(--slate-600);">${isZh ? "排序：" : "Sort:"}</label>
              <select id="mon-sort-sel" class="form-control" style="width:auto;padding:5px 10px;font-size:13px;">
                <option value="last_active" ${state.monSort === "last_active" ? "selected" : ""}>${isZh ? "最近活躍時間" : "Last Active"}</option>
                <option value="seat" ${state.monSort === "seat" ? "selected" : ""}>${isZh ? "班別及學號" : "Class & Seat"}</option>
                <option value="time" ${state.monSort === "time" ? "selected" : ""}>${isZh ? "累計在線時長" : "Study Time"}</option>
                <option value="attempts" ${state.monSort === "attempts" ? "selected" : ""}>${isZh ? "總操練量" : "Practice Count"}</option>
              </select>
            </div>
          </div>
        ` : ""}

        ${filtered.length === 0 ? `<p style="color:var(--slate-500);padding:14px 0;">${isZh ? "沒有符合篩選條件的學生。" : "No matching students."}</p>` : `
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${isZh ? "狀態" : "Status"}</th>
                  <th>${isZh ? "班別" : "Class"}</th>
                  <th>${isZh ? "學生 / 帳號" : "Student"}</th>
                  <th>${isZh ? "登入次數" : "Logins"}</th>
                  <th>${isZh ? "最後活躍時間" : "Last Active"}</th>
                  <th>${isZh ? "累計在線時長" : "Active Time"}</th>
                  <th>${isZh ? "歷屆真題 (甲一 / 甲二)" : "Past Qs (A1 / A2)"}</th>
                  <th>${isZh ? "隨機組卷 / 筆記" : "Random / Notes"}</th>
                  <th>${isZh ? "最近瀏覽" : "Last Page"}</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((r) => {
                  const stBadge = r.status === "active7d"
                    ? `<span class="q-badge badge-emerald">${isZh ? "🟢 活躍" : "🟢 Active"}</span>`
                    : r.status === "stale"
                      ? `<span class="q-badge badge-amber">${isZh ? "🟡 逾7日" : "🟡 >7d"}</span>`
                      : `<span class="q-badge badge-rose">${isZh ? "🔴 未登入" : "🔴 Never"}</span>`;
                  return `
                    <tr>
                      <td>${stBadge}</td>
                      <td><strong>${esc(r.student.class_name)}</strong></td>
                      <td>
                        <strong>${esc(r.student.display_name)}</strong>
                        <span class="mono" style="font-size:12px;color:var(--slate-500);margin-left:4px;">(${esc(r.student.username)})</span>
                      </td>
                      <td class="mono">${r.usage.login_count || 0}</td>
                      <td style="font-size:12.5px;white-space:nowrap;">${formatRelativeTime(r.lastIso, isZh)}</td>
                      <td class="mono" style="white-space:nowrap;">${formatDuration(r.usage.total_active_sec, isZh)}</td>
                      <td style="white-space:nowrap;">
                        <span class="q-badge badge-navy" style="font-size:11.5px;">甲一 ${r.a1.totalDone}</span>
                        <span class="q-badge badge-amber" style="font-size:11.5px;">甲二 ${r.a2.totalDone}</span>
                        ${r.totalAtt > 0 ? `<span style="font-size:12px;font-weight:700;margin-left:4px;color:var(--slate-700);">(${r.overallPct}%)</span>` : ""}
                      </td>
                      <td class="mono" style="font-size:12.5px;">🎲 ${r.usage.random_count || 0} · 📖 ${r.usage.notes_views || 0}</td>
                      <td style="font-size:12.5px;color:var(--slate-600);">${r.hasUsed ? esc(formatTabLabel(r.usage.last_section, r.usage.last_tab, isZh)) : "—"}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  }

  // ==================== S6 BILINGUAL FORMULAE LIST ====================
  function getEffectiveFormulaeLang() {
    return state.fmlLang || (Store.lang === "en" ? "en" : "zh");
  }

  function renderFormulaeTocItems() {
    const FML = window.YCKMC_Formulae;
    if (!FML) return "";
    const isZh = Store.lang === "zh";
    const pdfLang = getEffectiveFormulaeLang();
    const q = (state.fmlSearch || "").trim().toLowerCase();
    const items = FML.PAGES.filter((p) => {
      if (state.fmlStrand !== "all" && p.strand !== state.fmlStrand) return false;
      if (q) {
        const hay = `p${p.page} ${p.page} ${p.zh} ${p.en} ${p.kw}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (!items.length) {
      return `<div style="padding:18px 14px;font-size:13px;color:var(--slate-500);text-align:center;">${isZh ? "找不到符合的公式課題，請嘗試其他關鍵字。" : "No matching formula topics found."}</div>`;
    }
    return items.map((p) => {
      const active = p.page === state.fmlPage;
      const primary = pdfLang === "en" ? p.en : p.zh;
      const secondary = pdfLang === "en" ? p.zh : p.en;
      return `
        <button class="fml-toc-item ${active ? "active" : ""}" data-fml-page="${p.page}">
          <span class="fml-pg-badge">P.${p.page}</span>
          <div>
            <div class="fml-toc-title">${esc(primary)}</div>
            <div style="font-size:11.5px;color:var(--slate-500);margin-top:2px;">${esc(secondary)}</div>
          </div>
        </button>
      `;
    }).join("");
  }

  function renderFormulaeView() {
    const FML = window.YCKMC_Formulae;
    if (!FML) return `<div class="card"><p>Formulae module not loaded.</p></div>`;
    const isZh = Store.lang === "zh";
    const pdfLang = getEffectiveFormulaeLang();
    const totalPages = FML.PAGES.length;
    const curPageObj = FML.PAGES.find((p) => p.page === state.fmlPage) || FML.PAGES[0];
    const pdfUrl = FML.getPdfUrl(pdfLang);
    const dlName = pdfLang === "en" ? "YCKMC_S6_Formulae_List_EN.pdf" : "YCKMC_S6_公式表_中文版.pdf";

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">📐 ${isZh ? "中六數學公式表（中／英文對照 · 共 31 頁）" : "S6 Mathematics Formulae List (Bilingual · 31 Pages)"}</h2>
            <p class="card-desc">${isZh
              ? "涵蓋 DSE 必修部分全部核心公式、幾何定理及圖像性質。可按左方課題目錄或搜尋關鍵字即時跳頁，並隨時於同一頁切換中文版／英文版 PDF。"
              : "Complete HKDSE Compulsory Part formulae, geometric theorems, and graphs. Jump by topic or search keywords, and switch between Chinese and English PDFs on the exact same page."}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <a class="btn btn-sm btn-outline" href="${pdfUrl}#page=${state.fmlPage}" target="_blank" rel="noopener">🔗 ${isZh ? "新分頁開啟" : "Open PDF"}</a>
            <a class="btn btn-sm btn-emerald" href="${pdfUrl}" download="${dlName}">📥 ${isZh ? "下載完整 PDF" : "Download PDF"}</a>
          </div>
        </div>
        <div class="filter-pills" style="margin-bottom:0;">
          ${FML.STRANDS.map((st) => `
            <button class="pill-btn ${state.fmlStrand === st.id ? "active" : ""}" data-fml-strand="${st.id}">
              ${esc(isZh ? st.zh : st.en)}
            </button>
          `).join("")}
        </div>
      </div>

      <div class="fml-layout">
        <aside class="fml-sidebar">
          <div class="fml-sidebar-head">
            <input id="fml-search" class="form-control" style="padding:7px 10px;font-size:13px;" value="${esc(state.fmlSearch)}" placeholder="${isZh ? "🔍 搜尋公式 / 課題（如：圓、正弦、標準差…）" : "🔍 Search topic (e.g. circle, sine, locus...)"}" />
            <div style="font-size:11.5px;color:var(--slate-500);display:flex;justify-content:space-between;">
              <span>${isZh ? "點擊目錄即時跳頁" : "Click any chapter to jump"}</span>
              <span class="mono">P.1–P.${totalPages}</span>
            </div>
          </div>
          <div id="fml-toc-list" class="fml-toc-list">
            ${renderFormulaeTocItems()}
          </div>
        </aside>

        <section class="fml-viewer-card">
          <div class="fml-toolbar">
            <div class="fml-lang-switch" role="group" aria-label="PDF Language">
              <button class="fml-lang-btn ${pdfLang === "zh" ? "active" : ""}" data-fml-lang="zh">中文版 PDF</button>
              <button class="fml-lang-btn ${pdfLang === "en" ? "active" : ""}" data-fml-lang="en">English PDF</button>
            </div>

            <div class="fml-pager">
              <button class="btn btn-xs btn-outline" data-action="fml-prev" ${state.fmlPage <= 1 ? "disabled" : ""}>◀ ${isZh ? "上一頁" : "Prev"}</button>
              <span class="mono" style="font-size:13px;font-weight:700;padding:0 4px;">
                ${isZh ? `第 ${state.fmlPage} / ${totalPages} 頁` : `Page ${state.fmlPage} / ${totalPages}`}
              </span>
              <button class="btn btn-xs btn-outline" data-action="fml-next" ${state.fmlPage >= totalPages ? "disabled" : ""}>${isZh ? "下一頁" : "Next"} ▶</button>
            </div>

            <div class="fml-pager">
              <button class="btn btn-xs btn-outline" data-action="fml-zoom-out" title="Zoom Out">－</button>
              <button class="btn btn-xs ${state.fmlZoom === "fit" ? "btn-blue" : "btn-outline"}" data-action="fml-zoom-fit">${isZh ? "適合寬度" : "Fit"}</button>
              <button class="btn btn-xs btn-outline" data-action="fml-zoom-in" title="Zoom In">＋</button>
            </div>
          </div>

          <div style="padding:8px 16px;background:#fff;border-bottom:1px solid var(--slate-100);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:13.5px;color:var(--navy-900);">
              <span class="q-badge badge-blue" style="margin-right:6px;">P.${curPageObj.page}</span>
              ${esc(pdfLang === "en" ? curPageObj.en : curPageObj.zh)}
            </strong>
            <span style="font-size:12px;color:var(--slate-500);">${esc(pdfLang === "en" ? curPageObj.zh : curPageObj.en)}</span>
          </div>

          <div id="fml-stage" class="fml-stage">
            <div id="fml-loading" class="fml-loading">⏳ ${isZh ? "正在載入公式表…" : "Loading Formulae List..."}</div>
            <canvas id="fml-canvas" class="fml-canvas"></canvas>
            <div id="fml-fallback" style="display:none;width:100%;"></div>
          </div>
        </section>
      </div>
    `;
  }

  function mountFormulaePage() {
    if (state.tab !== "formulae" || !window.YCKMC_Formulae) return;
    const canvasEl = document.getElementById("fml-canvas");
    const statusEl = document.getElementById("fml-loading");
    const stageEl = document.getElementById("fml-stage");
    const fallbackEl = document.getElementById("fml-fallback");
    if (!canvasEl) return;
    window.YCKMC_Formulae.renderPage({
      lang: getEffectiveFormulaeLang(),
      pageNum: state.fmlPage,
      zoom: state.fmlZoom,
      canvasEl,
      statusEl,
      stageEl,
      fallbackEl
    });
  }

  function renderMain() {
    if (isGuestUser(state.user) && !["matrix", "practice", "random"].includes(state.tab)) {
      state.tab = "matrix";
    }
    switch (state.tab) {
      case "matrix": return renderMatrixView();
      case "notes": return renderNotesView();
      case "formulae": return renderFormulaeView();
      case "practice": return renderPracticeView();
      case "random": return renderRandomPaperView();
      case "analytics": return renderAnalyticsView();
      case "students": return renderTeacherStudentsView();
      case "monitor": return (state.user && (state.user.role === "teacher" || state.user.role === "admin")) ? renderMonitorView() : renderMatrixView();
      case "class_stats": return renderClassStatsView();
      case "teachers": return renderAdminTeachersView();
      case "admin_accounts": return renderAdminAccountsView();
      case "qbank": return renderQBankView();
      case "cloud": return renderCloudView();
      default: return renderMatrixView();
    }
  }

  function render() {
    const app = document.getElementById("app");
    if (!state.user) {
      app.innerHTML = renderLogin();
    } else {
      app.innerHTML = renderHeader() + `<main class="main-wrap">${renderMain()}</main>`;
    }
    bindEvents();
    renderMath(app);
    renderToast();
    if (state.user && state.tab === "formulae") {
      mountFormulaePage();
    }
  }

  // ==================== HELPERS: DOWNLOAD & CSV ====================
  function downloadText(filename, content, mime = "text/plain;charset=utf-8") {
    const blob = new Blob(["\uFEFF" + content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // ==================== IDLE-AWARE STUDENT ACTIVITY TRACKER ====================
  let usageLastInteractionMs = Date.now();
  let usagePendingSec = 0;
  let usageHeartbeatHandle = null;
  let usageListenersBound = false;

  function markInteraction() {
    usageLastInteractionMs = Date.now();
  }

  function startUsageHeartbeat() {
    if (!usageListenersBound) {
      ["click", "keydown", "touchstart", "scroll"].forEach((evt) => {
        window.addEventListener(evt, markInteraction, { passive: true });
      });
      usageListenersBound = true;
    }
    stopUsageHeartbeat();
    if (!state.user || state.user.role !== "student" || isGuestUser(state.user)) return;
    usageLastInteractionMs = Date.now();
    usageHeartbeatHandle = setInterval(() => {
      if (!state.user || state.user.role !== "student" || isGuestUser(state.user)) return;
      if (document.hidden) return;
      if (Date.now() - usageLastInteractionMs <= 120000) {
        usagePendingSec += 30;
        if (usagePendingSec >= 60) {
          const secToFlush = usagePendingSec;
          usagePendingSec = 0;
          Store.trackStudentUsage(state.user, { addSec: secToFlush, section: state.section, tab: state.tab }, true);
        }
      }
    }, 30000);
  }

  function stopUsageHeartbeat() {
    if (usageHeartbeatHandle) clearInterval(usageHeartbeatHandle);
    usageHeartbeatHandle = null;
  }

  async function flushUsagePending() {
    if (!state.user || state.user.role !== "student" || isGuestUser(state.user)) return;
    if (usagePendingSec > 0) {
      const s = usagePendingSec;
      usagePendingSec = 0;
      await Store.trackStudentUsage(state.user, { addSec: s, section: state.section, tab: state.tab }, true);
    }
  }

  function startMockTimer() {
    stopMockTimer();
    state.mockRunning = true;
    state.mockSecondsLeft = 35 * 60;
    state.mockTimerHandle = setInterval(() => {
      state.mockSecondsLeft -= 1;
      const el = document.getElementById("mock-clock");
      if (el) el.textContent = "⏱ " + formatClock(Math.max(0, state.mockSecondsLeft));
      if (state.mockSecondsLeft <= 0) {
        stopMockTimer();
        showToast(Store.lang === "zh" ? "⏰ 35 分鐘模擬計時結束！請核對評分標準。" : "⏰ 35-minute mock finished!");
        render();
      }
    }, 1000);
  }

  function stopMockTimer() {
    if (state.mockTimerHandle) clearInterval(state.mockTimerHandle);
    state.mockTimerHandle = null;
    state.mockRunning = false;
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Login form (async cryptographic unwrap & vault decryption)
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = document.getElementById("login-submit-btn");
        if (btn) {
          btn.disabled = true;
          btn.textContent = Store.lang === "zh" ? "🔐 正在驗證密鑰並解密題庫…" : "🔐 Verifying key & decrypting vault...";
        }
        try {
          const u = document.getElementById("login-user").value;
          const p = document.getElementById("login-pwd").value;
          const user = await Store.login(u, p);
          if (!user) {
            state.loginError = t("loginError");
            render();
            return;
          }
          state.loginError = "";
          state.user = user;
          state.tab = user.role === "admin" ? "teachers" : user.role === "teacher" ? "monitor" : "matrix";
          if (user.role === "student" && !isGuestUser(user)) {
            Store.trackStudentUsage(user, { login: true, section: state.section, tab: state.tab }, true);
            startUsageHeartbeat();
          }
          render();
        } catch (err) {
          state.loginError = err.message || t("loginError");
          render();
        }
      });
    }

    // Global actions
    document.querySelectorAll("[data-action]").forEach((el) => {
      el.addEventListener("click", async () => {
        const act = el.dataset.action;
        if (act === "toggle-lang") {
          Store.setLang(Store.lang === "zh" ? "en" : "zh");
          state.fmlLang = null;
          render();
        } else if (act === "fml-prev") {
          if (state.fmlPage > 1) { state.fmlPage -= 1; render(); }
        } else if (act === "fml-next") {
          const maxP = window.YCKMC_Formulae ? window.YCKMC_Formulae.PAGES.length : 31;
          if (state.fmlPage < maxP) { state.fmlPage += 1; render(); }
        } else if (act === "fml-zoom-in") {
          const cur = state.fmlZoom === "fit" ? 1 : Number(state.fmlZoom || 1);
          state.fmlZoom = Math.min(1.8, Math.round((cur + 0.2) * 100) / 100);
          render();
        } else if (act === "fml-zoom-out") {
          const cur = state.fmlZoom === "fit" ? 1 : Number(state.fmlZoom || 1);
          state.fmlZoom = Math.max(0.75, Math.round((cur - 0.2) * 100) / 100);
          render();
        } else if (act === "fml-zoom-fit") {
          state.fmlZoom = "fit";
          render();
        } else if (act === "logout") {
          await flushUsagePending();
          stopUsageHeartbeat();
          stopMockTimer();
          Store.logout();
          state.user = null;
          render();
        } else if (act === "go-practice-all") {
          jumpToPractice({ topicId: "all", year: "all" });
        } else if (act === "rnd-start-timer") {
          startMockTimer();
          render();
        } else if (act === "rnd-new-paper") {
          const modeSel = document.getElementById("rnd-mode-sel");
          const topicSel = document.getElementById("rnd-topic-sel");
          const countSel = document.getElementById("rnd-count-sel");
          generateRandomPaper(
            modeSel ? modeSel.value : state.rndMode,
            null,
            topicSel ? topicSel.value : state.rndTopicId,
            countSel ? countSel.value : state.rndCount
          );
          if (state.user && state.user.role === "student" && !isGuestUser(state.user)) {
            Store.trackStudentUsage(state.user, { randomPaper: true, section: state.section, tab: "random" }, true);
          }
          showToast(Store.lang === "zh"
            ? `🎲 已生成新練習 ${state.rndCode}（共 ${state.rndPaper.questions.length} 題 · ${state.rndPaper.totalMarks} 分）！`
            : `🎲 Generated ${state.rndCode} (${state.rndPaper.questions.length} Qs · ${state.rndPaper.totalMarks} marks)!`);
          render();
        } else if (act === "rnd-load-code") {
          const codeInp = document.getElementById("rnd-code-inp");
          const modeSel = document.getElementById("rnd-mode-sel");
          const topicSel = document.getElementById("rnd-topic-sel");
          const countSel = document.getElementById("rnd-count-sel");
          generateRandomPaper(
            modeSel ? modeSel.value : state.rndMode,
            codeInp ? codeInp.value : "",
            topicSel ? topicSel.value : state.rndTopicId,
            countSel ? countSel.value : state.rndCount
          );
          showToast(Store.lang === "zh" ? `已載入試卷編號 ${state.rndCode}` : `Loaded Paper Code ${state.rndCode}`);
          render();
        } else if (act === "rnd-copy-code") {
          if (state.rndPaper) {
            navigator.clipboard?.writeText(state.rndPaper.code);
            showToast(Store.lang === "zh" ? `已複製試卷編號 ${state.rndPaper.code}，學生輸入即可同步相同試卷！` : `Copied Paper Code ${state.rndPaper.code}!`);
          }
        } else if (act === "rnd-toggle-all") {
          const qs = state.rndPaper ? state.rndPaper.questions : [];
          const allRev = qs.length > 0 && qs.every((q) => state.rndRevealMap[q.id]);
          qs.forEach((q) => { state.rndRevealMap[q.id] = !allRev; });
          render();
        } else if (act === "rnd-print-q") {
          document.body.classList.add("print-questions-only");
          window.addEventListener("afterprint", () => document.body.classList.remove("print-questions-only"), { once: true });
          window.print();
          setTimeout(() => document.body.classList.remove("print-questions-only"), 1500);
        } else if (act === "rnd-print-ms") {
          const qs = state.rndPaper ? state.rndPaper.questions : [];
          qs.forEach((q) => { state.rndRevealMap[q.id] = true; });
          document.body.classList.remove("print-questions-only");
          render();
          setTimeout(() => window.print(), 250);
        } else if (act === "start-mock") {
          if (state.filterYear === "all") state.filterYear = "2025";
          state.filterTopic = "all";
          startMockTimer();
          render();
        } else if (act === "stop-mock") {
          stopMockTimer();
          render();
        } else if (act === "toggle-scheme") {
          const sp = document.getElementById("q-scratchpad");
          if (sp) state.scratchpad = sp.value;
          state.showScheme = !state.showScheme;
          render();
        } else if (act === "rubric-all") {
          const q = Store.getAllQuestions().find((x) => x.id === state.selectedQId);
          if (q) state.checkedRubric = (q.rubric || []).map((_, i) => i);
          render();
        } else if (act === "rubric-clear") {
          state.checkedRubric = [];
          render();
        } else if (act === "save-attempt") {
          const q = Store.getAllQuestions().find((x) => x.id === state.selectedQId);
          const sp = document.getElementById("q-scratchpad");
          if (sp) state.scratchpad = sp.value;
          if (q && state.user) {
            await Store.saveAttempt({
              username: state.user.username,
              question: q,
              checkedIndices: state.checkedRubric,
              studentNote: state.scratchpad
            });
            if (state.user.role === "student" && !isGuestUser(state.user)) {
              Store.trackStudentUsage(state.user, { action: true, section: state.section, tab: "practice" }, true);
            }
            showToast(t("savedToast"));
            render();
          }
        } else if (act === "prev-q" || act === "next-q") {
          const list = getFilteredQuestions();
          const idx = list.findIndex((x) => x.id === state.selectedQId);
          const next = act === "prev-q" ? list[idx - 1] : list[idx + 1];
          if (next) {
            selectQuestion(next);
            render();
          }
        } else if (act === "adm-select-all-vis") {
          const vis = getAdminFilteredAccounts().map((u) => u.username);
          const merged = new Set(state.admSelected.concat(vis));
          state.admSelected = Array.from(merged);
          render();
        } else if (act === "adm-clear-sel") {
          state.admSelected = [];
          render();
        } else if (act === "adm-batch-delete") {
          if (state.admSelected.length === 0) return;
          const preview = state.admSelected.slice(0, 6).join(", ") + (state.admSelected.length > 6 ? "…" : "");
          const msg = Store.lang === "zh"
            ? `確定要永久刪除已選取的 ${state.admSelected.length} 個戶口（${preview}）及其作答紀錄？此操作無法復原。`
            : `Permanently delete ${state.admSelected.length} selected account(s) (${preview}) and their records? This cannot be undone.`;
          if (!confirm(msg)) return;
          el.disabled = true;
          const count = await Store.batchDeleteUsers(state.admSelected);
          state.admSelected = [];
          showToast(Store.lang === "zh" ? `🗑 已成功刪除 ${count} 個戶口！` : `🗑 Deleted ${count} account(s)!`);
          render();
        } else if (act === "adm-pwd-selected" || act === "adm-pwd-filtered") {
          const pwdInp = document.getElementById("adm-uniform-pwd");
          const newPwd = pwdInp ? pwdInp.value.trim() : state.admNewPwd;
          state.admNewPwd = newPwd;
          if (!newPwd || newPwd.length < 4) {
            alert(Store.lang === "zh" ? "請輸入至少 4 個字元的新密碼。" : "Password must be at least 4 characters.");
            return;
          }
          const targets = act === "adm-pwd-selected"
            ? state.admSelected.filter((uname) => {
                const u = Store.users.find((x) => x.username === uname);
                return u && u.role === "student";
              })
            : getAdminFilteredAccounts().filter((u) => u.role === "student").map((u) => u.username);
          if (targets.length === 0) return;
          const msg = Store.lang === "zh"
            ? `確定要將這 ${targets.length} 個學生戶口的密碼統一修改為「${newPwd}」？`
            : `Set password to "${newPwd}" for ${targets.length} student account(s)?`;
          if (!confirm(msg)) return;
          el.disabled = true;
          el.textContent = Store.lang === "zh" ? "🔐 正在重新加密…" : "🔐 Re-encrypting...";
          const cnt = await Store.batchSetStudentPasswords(targets, newPwd);
          showToast(Store.lang === "zh" ? `🔑 已將 ${cnt} 個學生戶口密碼統一更新為 ${newPwd}！` : `🔑 Updated password to ${newPwd} for ${cnt} student(s)!`);
          render();
        } else if (act === "reset-class-123456") {
          if (!confirm(Store.lang === "zh" ? "確定要將本班所有學生密碼重設為 123456？" : "Reset all students in your class to password 123456?")) return;
          el.disabled = true;
          const cnt = await Store.resetClassStudentPasswords(state.user.username, "123456");
          showToast(Store.lang === "zh" ? `已將 ${cnt} 位學生密碼重設為 123456！` : `Reset ${cnt} students to 123456!`);
          render();
        } else if (act === "export-roster-csv") {
          const students = Store.getStudentsByTeacher(state.user.username);
          const header = "Class,SeatNo,DisplayName,Username,InitialPassword\n";
          const body = students.map((s) =>
            `"${s.class_name}",${s.seat_no},"${s.display_name}","${s.username}","${s.initial_password || "(Changed)"}"`
          ).join("\n");
          downloadText(`YCKMC_${state.user.class_name}_Students.csv`, header + body, "text/csv;charset=utf-8");
        } else if (act === "copy-roster") {
          const students = Store.getStudentsByTeacher(state.user.username);
          const txt = students.map((s) => `${s.display_name}\t${s.username}\t${s.initial_password || "(自訂密碼)"}`).join("\n");
          navigator.clipboard?.writeText(txt);
          showToast(Store.lang === "zh" ? "已複製學生帳號清單至剪貼簿！" : "Roster copied to clipboard!");
        } else if (act === "export-class-json") {
          const json = Store.exportClassSync(state.user.username);
          downloadText(`YCKMC_${state.user.class_name}_Sync.json`, json, "application/json");
        } else if (act === "export-monitor-csv") {
          const rows = getMonitorStudentRows().filter((r) => {
            if (state.user.role === "admin" && state.monClass !== "all" && r.student.class_name !== state.monClass) return false;
            return true;
          });
          const header = "Class,SeatNo,StudentName,Username,Status,LoginCount,LastActiveAt,ActiveMinutes,A1Completed,A2Completed,OverallPct,RandomPapers,NotesViews,LastPage\n";
          const body = rows.map((r) => {
            const mins = Math.round((r.usage.total_active_sec || 0) / 60);
            const lp = r.hasUsed ? `${r.usage.last_section || "A1"}:${r.usage.last_tab || ""}` : "";
            return `"${r.student.class_name}",${r.student.seat_no || 0},"${r.student.display_name}","${r.student.username}","${r.status}",${r.usage.login_count || 0},"${r.lastIso || "Never"}",${mins},${r.a1.totalDone},${r.a2.totalDone},${r.overallPct}%,${r.usage.random_count || 0},${r.usage.notes_views || 0},"${lp}"`;
          }).join("\n");
          downloadText(`YCKMC_UsageMonitor_${new Date().toISOString().slice(0, 10)}.csv`, header + body, "text/csv;charset=utf-8");
        } else if (act === "export-grades-csv") {
          const isAdmin = state.user.role === "admin";
          const students = isAdmin ? Store.getAllStudents() : Store.getStudentsByTeacher(state.user.username);
          const header = "Class,StudentName,Username,CompletedQuestions,EarnedMarks,FullMarks,AvgPct,EstA1OutOf35,WeakTopics\n";
          const body = students.map((s) => {
            const st = computeUserStats(s.username);
            const est = st.totalDone ? (st.avgPct * 0.35).toFixed(1) : "";
            const weak = st.weakTopics.map((id) => getTopicById(id).zh).join("; ");
            return `"${s.class_name}","${s.display_name}","${s.username}",${st.totalDone},${st.earned},${st.full},${st.avgPct}%,${est},"${weak}"`;
          }).join("\n");
          downloadText(`YCKMC_DSEA1_Grades.csv`, header + body, "text/csv;charset=utf-8");
        } else if (act === "new-question") {
          const isA2 = state.section === "A2";
          const existing2026 = Store.getAllQuestions(state.section).filter((q) => q.year === 2026);
          const nextNum = isA2 ? Math.max(10, existing2026.length + 10) : (existing2026.length + 1);
          state.editingQuestion = {
            id: "2026-Q" + nextNum,
            section: state.section,
            year: 2026, qnum: nextNum, topicId: isA2 ? "a2_polynomials" : "indices", marks: isA2 ? 7 : 3, status: "custom",
            question_zh: "", question_en: "", svg: "", solution_zh: "", solution_en: "",
            rubric: [
              { code: "1M", pts: 1, zh: "", en: "" },
              { code: "1M", pts: 1, zh: "", en: "" },
              { code: "1A", pts: 1, zh: "", en: "" }
            ]
          };
          render();
        } else if (act === "close-qmodal") {
          state.editingQuestion = null;
          render();
        } else if (act === "add-rubric-row") {
          state.editingQuestion.rubric.push({ code: "1A", pts: 1, zh: "", en: "" });
          render();
        } else if (act === "push-cloud") {
          try {
            await Store.pushLocalToCloud();
            showToast(Store.lang === "zh" ? "已成功把本機資料同步上 Supabase！" : "Local data pushed to cloud!");
          } catch (err) {
            alert("Push failed: " + err.message);
          }
        } else if (act === "pull-cloud") {
          try {
            await Store.pullFromCloud();
            showToast(Store.lang === "zh" ? "已從雲端載入最新資料！" : "Pulled latest cloud data!");
            render();
          } catch (err) {
            alert("Pull failed: " + err.message);
          }
        } else if (act === "disconnect-cloud") {
          Store.disconnectSupabase();
          showToast(Store.lang === "zh" ? "已切換回本機模式" : "Switched to Local Mode");
          render();
        } else if (act === "export-backup") {
          downloadText(`YCKMC_DSEA1_Backup_${new Date().toISOString().slice(0, 10)}.json`, Store.exportFullBackup(), "application/json");
        } else if (act === "copy-sql") {
          const pre = document.getElementById("sb-sql-pre");
          if (pre) {
            navigator.clipboard?.writeText(pre.textContent);
            showToast(Store.lang === "zh" ? "已複製 SQL 腳本！" : "SQL copied!");
          }
        }
      });
    });

    // Admin Batch Account Management filters & checkboxes
    const admRole = document.getElementById("adm-role-filter");
    if (admRole) admRole.addEventListener("change", () => { state.admRoleFilter = admRole.value; render(); });
    const admCls = document.getElementById("adm-class-filter");
    if (admCls) admCls.addEventListener("change", () => { state.admClassFilter = admCls.value; render(); });
    const admSearch = document.getElementById("adm-acc-search");
    if (admSearch) {
      admSearch.addEventListener("change", () => { state.admSearch = admSearch.value; render(); });
      admSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); state.admSearch = admSearch.value; render(); }
      });
    }
    const admPwdInp = document.getElementById("adm-uniform-pwd");
    if (admPwdInp) admPwdInp.addEventListener("input", () => { state.admNewPwd = admPwdInp.value; });
    const admCheckAll = document.getElementById("adm-check-all");
    if (admCheckAll) {
      admCheckAll.addEventListener("change", () => {
        const vis = getAdminFilteredAccounts().map((u) => u.username);
        const set = new Set(state.admSelected);
        if (admCheckAll.checked) vis.forEach((n) => set.add(n));
        else vis.forEach((n) => set.delete(n));
        state.admSelected = Array.from(set);
        render();
      });
    }
    document.querySelectorAll("[data-adm-chk]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const uname = cb.dataset.admChk;
        const set = new Set(state.admSelected);
        if (cb.checked) set.add(uname);
        else set.delete(uname);
        state.admSelected = Array.from(set);
        render();
      });
    });

    // Random paper mode, topic, count selectors, per-question reveal, and rubric checkboxes
    const rndModeSel = document.getElementById("rnd-mode-sel");
    if (rndModeSel) {
      rndModeSel.addEventListener("change", () => {
        generateRandomPaper(rndModeSel.value, state.rndCode, state.rndTopicId, state.rndCount);
        render();
      });
    }
    const rndTopicSel = document.getElementById("rnd-topic-sel");
    if (rndTopicSel) {
      rndTopicSel.addEventListener("change", () => {
        generateRandomPaper("topic", state.rndCode, rndTopicSel.value, state.rndCount);
        render();
      });
    }
    const rndCountSel = document.getElementById("rnd-count-sel");
    if (rndCountSel) {
      rndCountSel.addEventListener("change", () => {
        generateRandomPaper("topic", state.rndCode, state.rndTopicId, rndCountSel.value);
        render();
      });
    }
    document.querySelectorAll("[data-jump-rnd-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tab = "random";
        generateRandomPaper("topic", null, btn.dataset.jumpRndTopic, state.rndCount || 5);
        render();
      });
    });
    document.querySelectorAll("[data-rnd-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.rndToggle;
        state.rndRevealMap[qid] = !state.rndRevealMap[qid];
        render();
      });
    });
    document.querySelectorAll("[data-rnd-q]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const qid = cb.dataset.rndQ;
        const idx = Number(cb.dataset.rndIdx);
        const cur = state.rndChecked[qid] ? state.rndChecked[qid].slice() : [];
        if (cb.checked) {
          if (!cur.includes(idx)) cur.push(idx);
        } else {
          const pos = cur.indexOf(idx);
          if (pos !== -1) cur.splice(pos, 1);
        }
        state.rndChecked[qid] = cur;
        render();
      });
    });

    // Monitor filters
    const monStatusSel = document.getElementById("mon-status-sel");
    if (monStatusSel) monStatusSel.addEventListener("change", () => { state.monStatus = monStatusSel.value; render(); });
    const monClassSel = document.getElementById("mon-class-sel");
    if (monClassSel) monClassSel.addEventListener("change", () => { state.monClass = monClassSel.value; render(); });
    const monSortSel = document.getElementById("mon-sort-sel");
    if (monSortSel) monSortSel.addEventListener("change", () => { state.monSort = monSortSel.value; render(); });
    const monSearchInp = document.getElementById("mon-search-inp");
    if (monSearchInp) {
      monSearchInp.addEventListener("change", () => { state.monSearch = monSearchInp.value; render(); });
      monSearchInp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); state.monSearch = monSearchInp.value; render(); }
      });
    }

    // Section A(1) / A(2) Switcher
    document.querySelectorAll("[data-switch-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchSection(btn.dataset.switchSec);
        if (state.user && state.user.role === "student" && !isGuestUser(state.user)) {
          Store.trackStudentUsage(state.user, { section: state.section, tab: state.tab }, true);
        }
      });
    });

    // Tabs
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tab = btn.dataset.tab;
        if (state.user && state.user.role === "student" && !isGuestUser(state.user)) {
          const delta = { section: state.section, tab: state.tab };
          if (state.tab === "notes" || state.tab === "formulae") delta.noteView = true;
          Store.trackStudentUsage(state.user, delta, true);
        }
        render();
      });
    });

    // Matrix & Notes jump
    document.querySelectorAll("[data-jump-topic]").forEach((el) => {
      el.addEventListener("click", () => {
        jumpToPractice({
          topicId: el.dataset.jumpTopic,
          year: el.dataset.jumpYear || "all",
          qId: el.dataset.jumpQid || null
        });
      });
    });

    // Note category filter
    document.querySelectorAll("[data-note-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.noteCat = btn.dataset.noteCat;
        render();
      });
    });

    // S6 Formulae List controls (language switch, strand filter, TOC click, live search)
    document.querySelectorAll("[data-fml-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fmlLang = btn.dataset.fmlLang;
        render();
      });
    });
    document.querySelectorAll("[data-fml-strand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fmlStrand = btn.dataset.fmlStrand;
        render();
      });
    });
    function bindFormulaeTocClicks() {
      document.querySelectorAll("[data-fml-page]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.fmlPage = Number(btn.dataset.fmlPage) || 1;
          render();
          const viewer = document.querySelector(".fml-viewer-card");
          if (viewer && window.innerWidth <= 960) viewer.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }
    bindFormulaeTocClicks();
    const fmlSearch = document.getElementById("fml-search");
    if (fmlSearch) {
      fmlSearch.addEventListener("input", () => {
        state.fmlSearch = fmlSearch.value;
        const tocBox = document.getElementById("fml-toc-list");
        if (tocBox) {
          tocBox.innerHTML = renderFormulaeTocItems();
          bindFormulaeTocClicks();
        }
      });
    }

    // Practice filters
    const pfTopic = document.getElementById("pf-topic");
    const pfYear = document.getElementById("pf-year");
    const pfStatus = document.getElementById("pf-status");
    if (pfTopic) pfTopic.addEventListener("change", () => { state.filterTopic = pfTopic.value; state.selectedQId = null; render(); });
    if (pfYear) pfYear.addEventListener("change", () => { state.filterYear = pfYear.value; state.selectedQId = null; render(); });
    if (pfStatus) pfStatus.addEventListener("change", () => { state.filterStatus = pfStatus.value; state.selectedQId = null; render(); });

    document.querySelectorAll("[data-select-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = Store.getAllQuestions().find((x) => x.id === btn.dataset.selectQ);
        selectQuestion(q);
        render();
      });
    });

    document.querySelectorAll("[data-rubric-idx]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = Number(cb.dataset.rubricIdx);
        if (cb.checked) {
          if (!state.checkedRubric.includes(idx)) state.checkedRubric.push(idx);
        } else {
          state.checkedRubric = state.checkedRubric.filter((x) => x !== idx);
        }
        render();
      });
    });

    // Change Password form
    const cpForm = document.getElementById("change-pwd-form");
    if (cpForm) {
      cpForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const o = document.getElementById("cp-old").value;
        const n = document.getElementById("cp-new").value;
        const c = document.getElementById("cp-confirm").value;
        if (n !== c) { alert(Store.lang === "zh" ? "兩次輸入的新密碼不一致。" : "New passwords do not match."); return; }
        const res = await Store.changePassword(state.user.username, o, n);
        if (!res.ok) { alert(res.msg); return; }
        cpForm.reset();
        showToast(Store.lang === "zh" ? "密碼已更新！" : "Password updated!");
      });
    }

    // Teacher Batch Student Generator
    const genForm = document.getElementById("student-gen-form");
    if (genForm) {
      genForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const genMode = document.getElementById("gen-mode").value;
        if (genMode === "replace" && !confirm(Store.lang === "zh" ? "確定要重新生成整班戶口？本班現有學生帳號及紀錄將被覆蓋。" : "Replace all existing students in your class?")) {
          return;
        }
        const created = await Store.batchGenerateStudents({
          teacherUsername: state.user.username,
          className: document.getElementById("gen-class").value.trim(),
          prefix: document.getElementById("gen-prefix").value.trim(),
          count: document.getElementById("gen-count").value,
          pwdMode: document.getElementById("gen-pwd-mode").value,
          uniformPwd: document.getElementById("gen-uniform-pwd").value,
          genMode
        });
        state.user = Store.getSessionUser();
        showToast(Store.lang === "zh" ? `已成功生成 ${created.length} 個學生戶口！` : `Generated ${created.length} student accounts!`);
        render();
      });
    }

    // Inline student rename, reset, delete
    document.querySelectorAll("[data-rename-student]").forEach((inp) => {
      inp.addEventListener("change", async () => {
        await Store.updateUser(inp.dataset.renameStudent, { display_name: inp.value.trim() });
        showToast(Store.lang === "zh" ? "已更新學生姓名" : "Student name saved");
      });
    });
    document.querySelectorAll("[data-reset-stu]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const newPwd = Store.generateReadablePassword(6);
        await Store.updateUser(btn.dataset.resetStu, {}, newPwd);
        showToast(`${btn.dataset.resetStu} → ${newPwd}`);
        render();
      });
    });
    document.querySelectorAll("[data-del-stu]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!confirm(t("confirmDelete"))) return;
        await Store.deleteUser(btn.dataset.delStu);
        render();
      });
    });

    // Import Class Sync
    const importClassInp = document.getElementById("import-class-file");
    if (importClassInp) {
      importClassInp.addEventListener("change", async () => {
        const f = importClassInp.files[0];
        if (!f) return;
        try {
          await Store.importClassSync(await f.text());
          showToast(Store.lang === "zh" ? "已匯入班別學生戶口與紀錄！" : "Class sync imported!");
          render();
        } catch (err) { alert(err.message); }
      });
    }

    // Admin save teacher
    document.querySelectorAll("[data-save-teacher]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const uname = btn.dataset.saveTeacher;
        const display_name = document.getElementById("tc-name-" + uname).value.trim();
        const class_name = document.getElementById("tc-cls-" + uname).value.trim();
        const active = document.getElementById("tc-act-" + uname).value === "true";
        const newPwd = document.getElementById("tc-pwd-" + uname).value.trim();
        if (newPwd && newPwd.length < 4) {
          alert(Store.lang === "zh" ? "新密碼至少需要 4 個字元。" : "New password must be at least 4 characters.");
          return;
        }
        btn.disabled = true;
        btn.textContent = Store.lang === "zh" ? "🔐 儲存中…" : "🔐 Saving...";
        try {
          await Store.updateUser(uname, { display_name, class_name, active }, newPwd);
          const extra = !Store.isCloudMode() && newPwd
            ? (Store.lang === "zh" ? "（提示：目前為本機模式，跨裝置生效需於「雲端同步」接駁 Supabase）" : " (Local Mode: connect Supabase for cross-device sync)")
            : "";
          showToast((Store.lang === "zh" ? `已儲存 ${uname}${newPwd ? " 並更新密碼" : ""}！` : `Saved ${uname}!`) + extra);
        } catch (err) {
          alert("Save failed: " + err.message);
        }
        render();
      });
    });

    // QBank controls
    const qb2026 = document.getElementById("qb-2026-only");
    if (qb2026) qb2026.addEventListener("change", () => { state.qbank2026Only = qb2026.checked; render(); });
    const qbSearch = document.getElementById("qb-search");
    if (qbSearch) qbSearch.addEventListener("input", () => { state.qbankSearch = qbSearch.value; render(); });
    document.querySelectorAll("[data-edit-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const q = Store.getAllQuestions().find((x) => x.id === btn.dataset.editQ);
        if (q) {
          state.editingQuestion = JSON.parse(JSON.stringify(q));
          render();
        }
      });
    });
    document.querySelectorAll("[data-del-rrow]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.editingQuestion.rubric.splice(Number(btn.dataset.delRrow), 1);
        render();
      });
    });
    const qeForm = document.getElementById("q-editor-form");
    if (qeForm) {
      qeForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const rubric = Array.from(document.querySelectorAll(".qe-rrow")).map((row) => ({
          code: row.querySelector(".r-code").value.trim() || "1A",
          pts: parseInt(row.querySelector(".r-pts").value, 10) || 1,
          zh: row.querySelector(".r-zh").value.trim(),
          en: row.querySelector(".r-en").value.trim()
        }));
        const qObj = {
          id: document.getElementById("qe-id").value.trim(),
          section: (state.editingQuestion && state.editingQuestion.section) || state.section || "A1",
          year: parseInt(document.getElementById("qe-year").value, 10),
          qnum: parseInt(document.getElementById("qe-qnum").value, 10),
          topicId: document.getElementById("qe-topic").value,
          marks: parseInt(document.getElementById("qe-marks").value, 10),
          status: document.getElementById("qe-status").value,
          question_zh: document.getElementById("qe-qzh").value.trim(),
          question_en: document.getElementById("qe-qen").value.trim(),
          svg: document.getElementById("qe-svg").value.trim(),
          solution_zh: document.getElementById("qe-szh").value.trim(),
          solution_en: document.getElementById("qe-sen").value.trim(),
          rubric
        };
        await Store.saveQuestion(qObj, state.user.username);
        state.editingQuestion = null;
        showToast(Store.lang === "zh" ? `已儲存試題 ${qObj.id}！` : `Saved question ${qObj.id}!`);
        render();
      });
    }

    // Cloud Sync form & Backup
    const sbForm = document.getElementById("sb-config-form");
    if (sbForm) {
      sbForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const url = document.getElementById("sb-url").value;
        const key = document.getElementById("sb-key").value;
        try {
          await Store.connectSupabase(url, key);
          showToast(Store.lang === "zh" ? "☁ Supabase 雲端同步已啟用！" : "☁ Supabase Cloud Sync Connected!");
          render();
        } catch (err) {
          alert("Supabase Error: " + err.message);
        }
      });
    }
    const impBackup = document.getElementById("import-backup-file");
    if (impBackup) {
      impBackup.addEventListener("change", async () => {
        const f = impBackup.files[0];
        if (!f) return;
        try {
          await Store.importFullBackup(await f.text());
          showToast(Store.lang === "zh" ? "系統備份還原成功！" : "Backup restored!");
          render();
        } catch (err) { alert(err.message); }
      });
    }
  }

  // ==================== BOOTSTRAP ====================
  async function boot() {
    try {
      await Store.init();
      state.user = await Store.restoreSession();
      if (state.user) {
        state.tab = state.user.role === "admin" ? "teachers" : state.user.role === "teacher" ? "monitor" : "matrix";
        if (state.user.role === "student" && !isGuestUser(state.user)) {
          startUsageHeartbeat();
        }
      }
      render();
    } catch (err) {
      document.getElementById("app").innerHTML = `<div style="max-width:520px;margin:60px auto;padding:24px;background:#fff;border-radius:12px;border:1px solid #e2e8f0;font-family:sans-serif;">
        <h2 style="margin-top:0;color:#0f294a;">🔒 系統初始化失敗 / Initialization Error</h2>
        <p style="color:#475569;">${esc(err.message)}</p>
        <p style="font-size:13px;color:#64748b;">本系統採用瀏覽器原生 Web Crypto API 解密題庫，請透過 HTTPS 網址（例如 GitHub Pages）或本機伺服器（localhost）開啟。</p>
      </div>`;
    }
  }

  window.addEventListener("keydown", (e) => {
    if (!state.user || state.tab !== "formulae") return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (e.key === "ArrowLeft" && state.fmlPage > 1) {
      state.fmlPage -= 1;
      render();
    } else if (e.key === "ArrowRight") {
      const maxP = window.YCKMC_Formulae ? window.YCKMC_Formulae.PAGES.length : 31;
      if (state.fmlPage < maxP) {
        state.fmlPage += 1;
        render();
      }
    }
  });

  window.addEventListener("DOMContentLoaded", boot);
})();
