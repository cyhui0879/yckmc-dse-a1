/**
 * YCKMC S6 HKDSE P1 Section A(1) Drilling System — Encrypted Dual-Mode Storage & Auth Engine
 * Uses AES-256-CBC + HMAC-SHA256 + PBKDF2-SHA256 envelope key wrapping.
 * Zero plaintext questions or passwords exist in public storage or source code.
 */
(function () {
  const LS_USERS = "yckmc_dsea1_enc_users_v2";
  const LS_DELETED_USERS = "yckmc_dsea1_deleted_users_v1";
  const LS_ATTEMPTS = "yckmc_dsea1_attempts_v1";
  const LS_USAGE = "yckmc_dsea1_usage_v1";
  const LS_CUSTOM_Q = "yckmc_dsea1_custom_q_v1";
  const USAGE_QID = "__USAGE__";
  const SS_SESSION = "yckmc_dsea1_session_v2"; // sessionStorage only — cleared when tab closes
  const LS_SB_CONFIG = "yckmc_dsea1_sb_config_v1";
  const LS_SB_DISABLED = "yckmc_dsea1_sb_disabled_v1";
  const LS_LANG = "yckmc_dsea1_lang_v1";

  // Built-in School Cloud Database (YCKMC public Supabase URL + publishable key)
  const DEFAULT_SB_CONFIG = {
    url: "https://eiztqyfjyizdqjirwcrt.supabase.co",
    anonKey: "sb_publishable_iCQs-CobkxaaVC96_xqpug_BiNLhwJ1"
  };

  const Crypto = window.YCKMC_VaultCrypto;

  function generateReadablePassword(len = 8) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const arr = new Uint8Array(len);
    window.crypto.getRandomValues(arr);
    let out = "";
    for (let i = 0; i < len; i++) out += chars[arr[i] % chars.length];
    return out;
  }

  const Store = {
    sbClient: null,
    sbConfig: null,
    users: [],
    attempts: {},
    usageMap: {},
    customQuestions: {},
    vaultCiphertext: null,
    activeCMK: null, // Uint8Array(64) held only while logged in
    lang: "zh",

    getSupabaseConfig() {
      try {
        if (localStorage.getItem(LS_SB_DISABLED) === "1") return null;
        const raw = localStorage.getItem(LS_SB_CONFIG);
        if (raw) return JSON.parse(raw);
        return DEFAULT_SB_CONFIG.url && DEFAULT_SB_CONFIG.anonKey ? { ...DEFAULT_SB_CONFIG } : null;
      } catch {
        return DEFAULT_SB_CONFIG.url && DEFAULT_SB_CONFIG.anonKey ? { ...DEFAULT_SB_CONFIG } : null;
      }
    },

    isCloudMode() {
      return !!(this.sbClient && this.sbConfig && this.sbConfig.url && this.sbConfig.anonKey);
    },

    async init() {
      this.lang = localStorage.getItem(LS_LANG) || "zh";
      // Load public keyring & encrypted vault in parallel
      const [krRes, vtRes] = await Promise.all([
        fetch("data/keyring.json?v=20261221b", { cache: "no-store" }),
        fetch("data/vault.enc.json?v=20261221b", { cache: "no-store" })
      ]);
      if (!krRes.ok || !vtRes.ok) {
        throw new Error("Failed to load encrypted vault resources. Please serve over HTTPS or localhost.");
      }
      const baseKeyring = await krRes.json();
      this.vaultCiphertext = await vtRes.json();

      this._loadLocal(baseKeyring);

      const cfg = this.getSupabaseConfig();
      if (cfg && cfg.url && cfg.anonKey && window.supabase) {
        try {
          this.sbConfig = cfg;
          this.sbClient = window.supabase.createClient(cfg.url, cfg.anonKey);
          await this.pullFromCloud();
        } catch (err) {
          console.warn("Supabase init fallback to local mode:", err);
          this.sbClient = null;
        }
      }
    },

    _loadDeletedSet() {
      try {
        const raw = localStorage.getItem(LS_DELETED_USERS);
        return new Set(raw ? JSON.parse(raw) : []);
      } catch {
        return new Set();
      }
    },

    _saveDeletedSet(set) {
      localStorage.setItem(LS_DELETED_USERS, JSON.stringify(Array.from(set)));
    },

    _loadLocal(baseKeyring) {
      const vaultSigKey = "yckmc_dsea1_vault_mac_v4";
      const curMac = this.vaultCiphertext ? this.vaultCiphertext.mac : "";
      const prevMac = localStorage.getItem(vaultSigKey) || "";
      const vaultRotated = !!(curMac && prevMac !== curMac);
      if (curMac) localStorage.setItem(vaultSigKey, curMac);
      if (vaultRotated) {
        sessionStorage.removeItem(SS_SESSION);
        localStorage.removeItem(LS_DELETED_USERS);
      }

      const deletedSet = vaultRotated ? new Set() : this._loadDeletedSet();
      try {
        const u = vaultRotated ? null : localStorage.getItem(LS_USERS);
        if (u) {
          const parsed = JSON.parse(u);
          const map = new Map(parsed.map((x) => [x.username.toLowerCase(), x]));
          (baseKeyring || []).forEach((bk) => {
            const key = bk.username.toLowerCase();
            if (deletedSet.has(key)) return;
            const existing = map.get(key);
            if (!existing || (bk.updated_at && (!existing.updated_at || bk.updated_at > existing.updated_at))) {
              map.set(key, bk);
            }
          });
          this.users = Array.from(map.values());
          this._saveLocalUsers();
        } else {
          this.users = (baseKeyring || []).filter((bk) => !deletedSet.has(bk.username.toLowerCase()));
          this._saveLocalUsers();
        }
      } catch {
        this.users = baseKeyring || [];
      }
      try {
        const a = localStorage.getItem(LS_ATTEMPTS);
        const parsedA = a ? JSON.parse(a) : {};
        this.attempts = {};
        Object.entries(parsedA).forEach(([k, v]) => {
          if (v && v.question_id !== USAGE_QID && !String(k).endsWith("::" + USAGE_QID)) {
            this.attempts[k] = v;
          }
        });
      } catch {
        this.attempts = {};
      }
      try {
        const ug = localStorage.getItem(LS_USAGE);
        this.usageMap = ug ? JSON.parse(ug) : {};
      } catch {
        this.usageMap = {};
      }
      try {
        const q = localStorage.getItem(LS_CUSTOM_Q);
        this.customQuestions = q ? JSON.parse(q) : {};
      } catch {
        this.customQuestions = {};
      }
    },

    _saveLocalUsers() {
      localStorage.setItem(LS_USERS, JSON.stringify(this.users));
    },
    _saveLocalAttempts() {
      localStorage.setItem(LS_ATTEMPTS, JSON.stringify(this.attempts));
    },
    _saveLocalUsage() {
      localStorage.setItem(LS_USAGE, JSON.stringify(this.usageMap));
    },
    _saveLocalCustomQ() {
      localStorage.setItem(LS_CUSTOM_Q, JSON.stringify(this.customQuestions));
    },

    _todayKey() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    },

    _defaultUsage() {
      return {
        v: 1,
        login_count: 0,
        last_login_at: "",
        last_active_at: "",
        total_active_sec: 0,
        random_count: 0,
        notes_views: 0,
        last_section: "A1",
        last_tab: "matrix",
        daily: {}
      };
    },

    _parseUsageRow(row) {
      const base = this._defaultUsage();
      if (!row) return base;
      try {
        const parsed = typeof row.student_note === "string" && row.student_note.trim().startsWith("{")
          ? JSON.parse(row.student_note)
          : {};
        return {
          ...base,
          ...parsed,
          daily: (parsed.daily && typeof parsed.daily === "object") ? parsed.daily : {},
          last_active_at: parsed.last_active_at || row.updated_at || ""
        };
      } catch {
        return { ...base, last_active_at: row.updated_at || "" };
      }
    },

    _makeUsageDbRow(username, uObj) {
      const uname = String(username || "").toLowerCase();
      return {
        id: `${uname}::${USAGE_QID}`,
        username: uname,
        question_id: USAGE_QID,
        topic_id: USAGE_QID,
        year: 0,
        earned_marks: 0,
        full_marks: 0,
        checked_rubric: [],
        student_note: JSON.stringify(uObj),
        updated_at: uObj.last_active_at || new Date().toISOString()
      };
    },

    getUsage(username) {
      const uname = String(username || "").toLowerCase();
      const raw = this.usageMap[uname];
      const base = raw ? { ...this._defaultUsage(), ...raw, daily: { ...(raw.daily || {}) } } : this._defaultUsage();
      const atts = this.getUserAttempts(uname);
      if (atts.length > 0) {
        let latestAtt = "";
        atts.forEach((a) => {
          if (a.updated_at && (!latestAtt || a.updated_at > latestAtt)) latestAtt = a.updated_at;
          if (a.updated_at) {
            const dk = String(a.updated_at).slice(0, 10);
            if (!base.daily[dk]) base.daily[dk] = { sec: 0, actions: 1 };
          }
        });
        if (latestAtt && (!base.last_active_at || latestAtt > base.last_active_at)) {
          base.last_active_at = latestAtt;
        }
      }
      return base;
    },

    async trackStudentUsage(user, delta = {}, syncCloud = true) {
      if (!user || user.role !== "student") return null;
      const uname = String(user.username || "").toLowerCase();
      if (!uname || uname === "guest") return null;

      const cur = this.usageMap[uname]
        ? { ...this._defaultUsage(), ...this.usageMap[uname], daily: { ...(this.usageMap[uname].daily || {}) } }
        : this._defaultUsage();
      const nowIso = new Date().toISOString();
      const today = this._todayKey();
      if (!cur.daily[today]) cur.daily[today] = { sec: 0, actions: 0 };

      if (delta.login) {
        cur.login_count = (Number(cur.login_count) || 0) + 1;
        cur.last_login_at = nowIso;
        cur.daily[today].actions = (Number(cur.daily[today].actions) || 0) + 1;
      }
      if (delta.addSec > 0) {
        const s = Math.round(delta.addSec);
        cur.total_active_sec = (Number(cur.total_active_sec) || 0) + s;
        cur.daily[today].sec = (Number(cur.daily[today].sec) || 0) + s;
      }
      if (delta.randomPaper) {
        cur.random_count = (Number(cur.random_count) || 0) + 1;
        cur.daily[today].actions = (Number(cur.daily[today].actions) || 0) + 1;
      }
      if (delta.noteView) {
        cur.notes_views = (Number(cur.notes_views) || 0) + 1;
        cur.daily[today].actions = (Number(cur.daily[today].actions) || 0) + 1;
      }
      if (delta.action) {
        cur.daily[today].actions = (Number(cur.daily[today].actions) || 0) + 1;
      }
      if (delta.section) cur.last_section = delta.section;
      if (delta.tab) cur.last_tab = delta.tab;
      cur.last_active_at = nowIso;

      // Keep only the most recent 30 days in daily bucket to keep payload compact
      const keys = Object.keys(cur.daily).sort();
      if (keys.length > 30) {
        keys.slice(0, keys.length - 30).forEach((k) => { delete cur.daily[k]; });
      }

      this.usageMap[uname] = cur;
      this._saveLocalUsage();

      if (syncCloud && this.sbClient) {
        try {
          await this.sbClient.from("yckmc_attempts").upsert([this._makeUsageDbRow(uname, cur)], { onConflict: "id" });
        } catch (err) {
          console.warn("Usage telemetry sync warning:", err);
        }
      }
      return cur;
    },

    setLang(lang) {
      this.lang = lang;
      localStorage.setItem(LS_LANG, lang);
    },

    async _unlockVaultWithCMK(cmk64) {
      const decrypted = await Crypto.decryptVault(this.vaultCiphertext, cmk64);
      window.YCKMC_YEARS = decrypted.years || [];
      window.YCKMC_TOPICS = decrypted.topics || [];
      window.YCKMC_QUESTIONS = (decrypted.questions || []).map((q) => ({ section: "A1", ...q }));
      window.YCKMC_A2_TOPICS = decrypted.a2_topics || [];
      window.YCKMC_A2_QUESTIONS = (decrypted.a2_questions || []).map((q) => ({ section: "A2", ...q }));
      window.YCKMC_B_TOPICS = decrypted.b_topics || [];
      window.YCKMC_B_QUESTIONS = (decrypted.b_questions || []).map((q) => ({ section: "B", ...q }));
      this.activeCMK = cmk64;
    },

    _clearMemoryVault() {
      this.activeCMK = null;
      window.YCKMC_YEARS = [];
      window.YCKMC_TOPICS = [];
      window.YCKMC_QUESTIONS = [];
      window.YCKMC_A2_TOPICS = [];
      window.YCKMC_A2_QUESTIONS = [];
      window.YCKMC_B_TOPICS = [];
      window.YCKMC_B_QUESTIONS = [];
    },

    // --- Cryptographic Login & Session Restore ---
    async login(username, password) {
      let uname = (username || "").trim().toLowerCase();
      let user = this.users.find((u) => u.username.toLowerCase() === uname);
      // Friendly normalization: allow "6a1" / "6A1" to match "6a01"
      if (!user) {
        const m = uname.match(/^([0-9][a-z])([1-9])$/);
        if (m) {
          uname = m[1] + "0" + m[2];
          user = this.users.find((u) => u.username.toLowerCase() === uname);
        }
      }
      if (!user || !user.active) return null;

      const cmk = await Crypto.unwrapCMKForUser(user, password);
      if (!cmk) return null;

      await this._unlockVaultWithCMK(cmk);
      sessionStorage.setItem(SS_SESSION, JSON.stringify({
        username: user.username,
        cmk: Crypto.bytesToB64(cmk),
        ts: Date.now()
      }));
      return user;
    },

    async restoreSession() {
      try {
        const raw = sessionStorage.getItem(SS_SESSION);
        if (!raw) return null;
        const { username, cmk } = JSON.parse(raw);
        if (!username || !cmk) return null;
        const user = this.users.find((u) => u.username === username && u.active);
        if (!user) return null;
        const cmkBytes = Crypto.b64ToBytes(cmk);
        await this._unlockVaultWithCMK(cmkBytes);
        return user;
      } catch {
        sessionStorage.removeItem(SS_SESSION);
        this._clearMemoryVault();
        return null;
      }
    },

    getSessionUser() {
      try {
        const raw = sessionStorage.getItem(SS_SESSION);
        if (!raw) return null;
        const { username } = JSON.parse(raw);
        return this.users.find((u) => u.username === username && u.active) || null;
      } catch {
        return null;
      }
    },

    logout() {
      sessionStorage.removeItem(SS_SESSION);
      this._clearMemoryVault();
    },

    async changePassword(username, oldPwd, newPwd) {
      const idx = this.users.findIndex((u) => u.username === username);
      if (idx === -1) return { ok: false, msg: "User not found" };
      const cmk = await Crypto.unwrapCMKForUser(this.users[idx], oldPwd);
      if (!cmk) return { ok: false, msg: "Current password incorrect" };

      const iter = this.users[idx].role === "student" ? 60000 : 150000;
      const wrapped = await Crypto.wrapCMKForUser(username, newPwd, cmk, iter);
      this.users[idx] = {
        ...this.users[idx],
        salt: wrapped.salt,
        iter: wrapped.iter,
        wrapped_key: wrapped.wrapped_key,
        initial_password: "",
        updated_at: new Date().toISOString()
      };
      this._saveLocalUsers();
      if (this.sbClient) {
        await this.sbClient.from("yckmc_users").upsert([this.users[idx]], { onConflict: "username" });
      }
      return { ok: true };
    },

    // --- Supabase Cloud Sync ---
    async connectSupabase(url, anonKey) {
      if (!window.supabase) throw new Error("Supabase SDK failed to load (offline?).");
      const cleanUrl = url.trim().replace(/\/+$/, "");
      const cleanKey = anonKey.trim();
      const client = window.supabase.createClient(cleanUrl, cleanKey);
      const { error } = await client.from("yckmc_users").select("username").limit(1);
      if (error) throw new Error(error.message || "Unable to query yckmc_users. Please run supabase-schema.sql first.");
      this.sbConfig = { url: cleanUrl, anonKey: cleanKey };
      this.sbClient = client;
      localStorage.removeItem(LS_SB_DISABLED);
      localStorage.setItem(LS_SB_CONFIG, JSON.stringify(this.sbConfig));
      const { data: existing } = await client.from("yckmc_users").select("username").limit(1);
      if (!existing || existing.length === 0) {
        await this.pushLocalToCloud();
      } else {
        await this.pullFromCloud();
      }
    },

    disconnectSupabase() {
      this.sbClient = null;
      this.sbConfig = null;
      localStorage.removeItem(LS_SB_CONFIG);
      localStorage.setItem(LS_SB_DISABLED, "1");
    },

    async pullFromCloud() {
      if (!this.sbClient) return;
      const [uRes, aRes, qRes] = await Promise.all([
        this.sbClient.from("yckmc_users").select("*").order("created_at", { ascending: true }),
        this.sbClient.from("yckmc_attempts").select("*"),
        this.sbClient.from("yckmc_custom_questions").select("*")
      ]);
      if (uRes.error) throw uRes.error;
      if (uRes.data && uRes.data.length > 0) {
        this.users = uRes.data;
        this._saveLocalUsers();
      } else if (this.users.length > 0) {
        // First-time bootstrap: seed the 206 encrypted accounts into the empty cloud table
        const { error: seedErr } = await this.sbClient.from("yckmc_users").upsert(this.users, { onConflict: "username" });
        if (seedErr) throw seedErr;
      }
      if (!aRes.error && aRes.data) {
        const map = {};
        const umap = {};
        aRes.data.forEach((row) => {
          if (row.question_id === USAGE_QID || String(row.id || "").endsWith("::" + USAGE_QID)) {
            const uname = String(row.username || "").toLowerCase();
            if (uname) umap[uname] = this._parseUsageRow(row);
          } else {
            map[row.id] = row;
          }
        });
        this.attempts = map;
        this.usageMap = umap;
        this._saveLocalAttempts();
        this._saveLocalUsage();
      }
      if (!qRes.error && qRes.data) {
        const qmap = {};
        qRes.data.forEach((row) => { qmap[row.id] = row.payload; });
        this.customQuestions = qmap;
        this._saveLocalCustomQ();
      }
    },

    async pushLocalToCloud() {
      if (!this.sbClient) throw new Error("Cloud not connected");
      if (this.users.length) {
        const { error } = await this.sbClient.from("yckmc_users").upsert(this.users, { onConflict: "username" });
        if (error) throw error;
      }
      const attemptRows = Object.values(this.attempts);
      const usageRows = Object.entries(this.usageMap).map(([uname, uObj]) => this._makeUsageDbRow(uname, uObj));
      const allRows = attemptRows.concat(usageRows);
      if (allRows.length) {
        const { error } = await this.sbClient.from("yckmc_attempts").upsert(allRows, { onConflict: "id" });
        if (error) throw error;
      }
      const cqRows = Object.values(this.customQuestions).map((q) => ({
        id: q.id,
        year: q.year,
        qnum: q.qnum,
        topic_id: q.topicId,
        marks: q.marks,
        status: q.status || "custom",
        payload: q,
        updated_at: new Date().toISOString()
      }));
      if (cqRows.length) {
        const { error } = await this.sbClient.from("yckmc_custom_questions").upsert(cqRows, { onConflict: "id" });
        if (error) throw error;
      }
    },

    // --- Teacher & Student Account Management ---
    getTeachers() {
      return this.users.filter((u) => u.role === "teacher");
    },

    getStudentsByTeacher(teacherUsername) {
      return this.users
        .filter((u) => u.role === "student" && u.teacher_username === teacherUsername)
        .sort((a, b) => (a.seat_no || 0) - (b.seat_no || 0) || a.username.localeCompare(b.username));
    },

    getAllStudents() {
      return this.users
        .filter((u) => u.role === "student" && u.username.toLowerCase() !== "guest")
        .sort((a, b) => (a.class_name || "").localeCompare(b.class_name || "") || (a.seat_no || 0) - (b.seat_no || 0));
    },

    async updateUser(username, patch, newPlainPassword) {
      const idx = this.users.findIndex((u) => u.username === username);
      if (idx === -1) return null;
      let u = { ...this.users[idx], ...patch, updated_at: new Date().toISOString() };
      if (newPlainPassword && newPlainPassword.trim()) {
        if (!this.activeCMK) throw new Error("Vault not unlocked");
        const iter = u.role === "student" ? 60000 : 150000;
        const wrapped = await Crypto.wrapCMKForUser(u.username, newPlainPassword.trim(), this.activeCMK, iter);
        u = {
          ...u,
          salt: wrapped.salt,
          iter: wrapped.iter,
          wrapped_key: wrapped.wrapped_key,
          initial_password: u.role === "student" ? newPlainPassword.trim() : ""
        };
      }
      this.users[idx] = u;
      this._saveLocalUsers();
      if (this.sbClient) {
        await this.sbClient.from("yckmc_users").upsert([u], { onConflict: "username" });
      }
      return u;
    },

    async deleteUser(username) {
      return this.batchDeleteUsers([username]);
    },

    async batchDeleteUsers(usernames) {
      const targetSet = new Set(
        (usernames || [])
          .map((u) => String(u || "").trim().toLowerCase())
          .filter((u) => u && u !== "admin")
      );
      if (targetSet.size === 0) return 0;

      const toDelete = this.users.filter((u) => targetSet.has(u.username.toLowerCase()) && u.role !== "admin");
      if (toDelete.length === 0) return 0;

      const exactNames = toDelete.map((u) => u.username);
      const exactLower = new Set(exactNames.map((n) => n.toLowerCase()));

      this.users = this.users.filter((u) => !exactLower.has(u.username.toLowerCase()));
      Object.keys(this.attempts).forEach((k) => {
        const uname = k.split("::")[0].toLowerCase();
        if (exactLower.has(uname)) delete this.attempts[k];
      });

      const delSet = this._loadDeletedSet();
      exactLower.forEach((n) => delSet.add(n));
      this._saveDeletedSet(delSet);
      this._saveLocalUsers();
      this._saveLocalAttempts();

      if (this.sbClient && exactNames.length) {
        await this.sbClient.from("yckmc_users").delete().in("username", exactNames);
      }
      return exactNames.length;
    },

    async batchSetStudentPasswords(usernames, newPlainPassword) {
      if (!this.activeCMK) throw new Error("Vault key not unlocked");
      const pwd = String(newPlainPassword || "").trim();
      if (pwd.length < 4) throw new Error("Password must be at least 4 characters");

      const targetSet = Array.isArray(usernames)
        ? new Set(usernames.map((u) => String(u || "").toLowerCase()))
        : null;
      const now = new Date().toISOString();
      const updated = [];

      for (let i = 0; i < this.users.length; i++) {
        const u = this.users[i];
        if (u.role !== "student" || u.username.toLowerCase() === "guest") continue;
        if (targetSet && !targetSet.has(u.username.toLowerCase())) continue;
        const wrapped = await Crypto.wrapCMKForUser(u.username, pwd, this.activeCMK, 30000);
        this.users[i] = {
          ...u,
          salt: wrapped.salt,
          iter: wrapped.iter,
          wrapped_key: wrapped.wrapped_key,
          initial_password: pwd,
          updated_at: now
        };
        updated.push(this.users[i]);
      }

      this._saveLocalUsers();
      if (this.sbClient && updated.length) {
        await this.sbClient.from("yckmc_users").upsert(updated, { onConflict: "username" });
      }
      return updated.length;
    },

    async resetClassStudentPasswords(teacherUsername, newPlainPassword = "123456") {
      const targets = this.users
        .filter((u) => u.role === "student" && (!teacherUsername || u.teacher_username === teacherUsername))
        .map((u) => u.username);
      return this.batchSetStudentPasswords(targets, newPlainPassword);
    },

    async batchGenerateStudents({ teacherUsername, className, prefix, count, pwdMode, uniformPwd, genMode }) {
      if (!this.activeCMK) throw new Error("Vault key not unlocked");
      const cleanPrefix = (prefix || className || "s6").toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const n = Math.max(1, Math.min(60, parseInt(count, 10) || 1));
      const now = new Date().toISOString();

      let startSeat = 1;
      if (genMode === "replace") {
        const toRemove = this.users.filter((u) => u.role === "student" && u.teacher_username === teacherUsername);
        const removeSet = new Set(toRemove.map((u) => u.username));
        this.users = this.users.filter((u) => !removeSet.has(u.username));
        Object.keys(this.attempts).forEach((k) => {
          const uname = k.split("::")[0];
          if (removeSet.has(uname)) delete this.attempts[k];
        });
        if (this.sbClient && toRemove.length) {
          await this.sbClient.from("yckmc_users").delete().eq("teacher_username", teacherUsername).eq("role", "student");
        }
      } else {
        const existing = this.getStudentsByTeacher(teacherUsername);
        startSeat = existing.reduce((mx, s) => Math.max(mx, s.seat_no || 0), 0) + 1;
      }

      const existingNames = new Set(this.users.map((u) => u.username.toLowerCase()));
      const created = [];
      for (let i = 0; i < n; i++) {
        const seat = startSeat + i;
        let uname = cleanPrefix + String(seat).padStart(2, "0");
        let suffix = 1;
        while (existingNames.has(uname.toLowerCase())) {
          uname = cleanPrefix + String(seat).padStart(2, "0") + "_" + suffix++;
        }
        existingNames.add(uname.toLowerCase());
        const plainPwd = pwdMode === "uniform" && uniformPwd ? uniformPwd.trim() : generateReadablePassword(8);
        const wrapped = await Crypto.wrapCMKForUser(uname, plainPwd, this.activeCMK, 60000);
        const student = {
          username: uname,
          role: "student",
          display_name: `${className} #${String(seat).padStart(2, "0")}`,
          class_name: className,
          teacher_username: teacherUsername,
          seat_no: seat,
          salt: wrapped.salt,
          iter: wrapped.iter,
          wrapped_key: wrapped.wrapped_key,
          initial_password: plainPwd,
          active: true,
          created_at: now,
          updated_at: now
        };
        this.users.push(student);
        created.push(student);
      }

      // Clear tombstones for newly generated usernames
      const delSet = this._loadDeletedSet();
      created.forEach((s) => delSet.delete(s.username.toLowerCase()));
      this._saveDeletedSet(delSet);

      const tIdx = this.users.findIndex((u) => u.username === teacherUsername);
      if (tIdx !== -1 && className) {
        this.users[tIdx].class_name = className;
      }

      this._saveLocalUsers();
      this._saveLocalAttempts();
      if (this.sbClient && created.length) {
        await this.sbClient.from("yckmc_users").upsert(created, { onConflict: "username" });
        if (tIdx !== -1) {
          await this.sbClient.from("yckmc_users").upsert([this.users[tIdx]], { onConflict: "username" });
        }
      }
      return created;
    },

    // --- Questions ---
    getAllQuestions(section) {
      const a1 = (window.YCKMC_QUESTIONS || []).slice();
      const a2 = (window.YCKMC_A2_QUESTIONS || []).slice();
      const b = (window.YCKMC_B_QUESTIONS || []).slice();
      const map = new Map();
      const inferSec = (q) => {
        if (q.section) return q.section;
        const tid = String(q.topicId || "");
        if (tid.startsWith("b_") || Number(q.qnum) >= 15) return "B";
        if (tid.startsWith("a2_") || Number(q.qnum) >= 10) return "A2";
        return "A1";
      };
      if (!section || section === "ALL" || section === "A1") {
        a1.forEach((q) => map.set(q.id, { section: "A1", ...q }));
      }
      if (!section || section === "ALL" || section === "A2") {
        a2.forEach((q) => map.set(q.id, { section: "A2", ...q }));
      }
      if (!section || section === "ALL" || section === "B") {
        b.forEach((q) => map.set(q.id, { section: "B", ...q }));
      }
      Object.values(this.customQuestions).forEach((cq) => {
        const s = inferSec(cq);
        if (!section || section === "ALL" || section === s) {
          map.set(cq.id, { ...cq, section: s });
        }
      });
      return Array.from(map.values()).sort((a, b) => a.year - b.year || a.qnum - b.qnum);
    },

    async saveQuestion(qObj, updatedBy) {
      this.customQuestions[qObj.id] = qObj;
      this._saveLocalCustomQ();
      if (this.sbClient) {
        await this.sbClient.from("yckmc_custom_questions").upsert([{
          id: qObj.id,
          year: qObj.year,
          qnum: qObj.qnum,
          topic_id: qObj.topicId,
          marks: qObj.marks,
          status: qObj.status || "custom",
          payload: qObj,
          updated_by: updatedBy || "",
          updated_at: new Date().toISOString()
        }], { onConflict: "id" });
      }
    },

    async deleteCustomQuestion(id) {
      delete this.customQuestions[id];
      this._saveLocalCustomQ();
      if (this.sbClient) {
        await this.sbClient.from("yckmc_custom_questions").delete().eq("id", id);
      }
    },

    // --- Attempts ---
    getAttempt(username, questionId) {
      return this.attempts[username + "::" + questionId] || null;
    },

    getUserAttempts(username) {
      const prefix = username + "::";
      return Object.values(this.attempts).filter((a) => a.id.startsWith(prefix));
    },

    async saveAttempt({ username, question, checkedIndices, studentNote }) {
      const rubric = question.rubric || [];
      let earned = 0;
      checkedIndices.forEach((idx) => {
        if (rubric[idx]) earned += Number(rubric[idx].pts || 0);
      });
      earned = Math.min(question.marks, earned);
      const record = {
        id: username + "::" + question.id,
        username,
        question_id: question.id,
        topic_id: question.topicId,
        year: question.year,
        earned_marks: earned,
        full_marks: question.marks,
        checked_rubric: checkedIndices,
        student_note: studentNote || "",
        updated_at: new Date().toISOString()
      };
      this.attempts[record.id] = record;
      this._saveLocalAttempts();
      if (this.sbClient && String(username || "").toLowerCase() !== "guest") {
        await this.sbClient.from("yckmc_attempts").upsert([record], { onConflict: "id" });
      }
      return record;
    },

    // --- Backup & Class Sync ---
    exportFullBackup() {
      return JSON.stringify({
        app: "YCKMC-DSE-A1",
        version: 3,
        exported_at: new Date().toISOString(),
        users: this.users,
        attempts: this.attempts,
        usageMap: this.usageMap,
        customQuestions: this.customQuestions
      }, null, 2);
    },

    async importFullBackup(jsonStr) {
      const data = JSON.parse(jsonStr);
      if (data.app !== "YCKMC-DSE-A1") throw new Error("Invalid backup format");
      if (Array.isArray(data.users)) this.users = data.users;
      if (data.attempts && typeof data.attempts === "object") this.attempts = data.attempts;
      if (data.usageMap && typeof data.usageMap === "object") this.usageMap = data.usageMap;
      if (data.customQuestions && typeof data.customQuestions === "object") this.customQuestions = data.customQuestions;
      this._saveLocalUsers();
      this._saveLocalAttempts();
      this._saveLocalUsage();
      this._saveLocalCustomQ();
      if (this.sbClient) await this.pushLocalToCloud();
    },

    exportClassSync(teacherUsername) {
      const students = this.getStudentsByTeacher(teacherUsername);
      const stuSet = new Set(students.map((s) => s.username));
      const classAttempts = {};
      Object.entries(this.attempts).forEach(([k, v]) => {
        if (stuSet.has(v.username)) classAttempts[k] = v;
      });
      return JSON.stringify({
        app: "YCKMC-DSE-A1-CLASS",
        teacherUsername,
        exported_at: new Date().toISOString(),
        students,
        attempts: classAttempts
      }, null, 2);
    },

    async importClassSync(jsonStr) {
      const data = JSON.parse(jsonStr);
      if (data.app !== "YCKMC-DSE-A1-CLASS") throw new Error("Invalid class sync file");
      const map = new Map(this.users.map((u) => [u.username, u]));
      (data.students || []).forEach((s) => map.set(s.username, s));
      this.users = Array.from(map.values());
      Object.assign(this.attempts, data.attempts || {});
      this._saveLocalUsers();
      this._saveLocalAttempts();
      if (this.sbClient) await this.pushLocalToCloud();
    },

    generateReadablePassword
  };

  window.YCKMC_Store = Store;
})();
