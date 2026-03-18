/**
 * ShiftTokens – auth.js
 * Session management via localStorage.
 * Login now validates against store.js data so changes persist.
 * IMPORTANT: load store.js BEFORE auth.js on every page.
 */

const SESSION_KEY = 'st_session';

// ── Session helpers ────────────────────────────────────────────────────────
function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}

function _saveSession(user) {
  const session = { role: user.role, username: user.username, name: user.name, avatar: user.avatar, data: user };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

function logout() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = 'login.html';
}

/**
 * Login: validates against the live store data.
 * Returns { ok, session, kyc, error }
 */
function login(role, username, password) {
  // Validate role matches what was entered
  const result = Store_login(username.toLowerCase().trim(), password);
  if (!result.ok) return { ok: false, error: result.error };
  if (result.user.role !== role) return { ok: false, error: `This account is registered as a ${result.user.role}, not ${role}.` };
  const session = _saveSession(result.user);
  return { ok: true, session, kyc: result.kyc };
}

/**
 * Call at top of each protected page.
 * Refreshes session data from store every time (so balance updates are visible).
 * Redirects to login if no session or account suspended.
 */
function requireAuth(requiredRole) {
  let session = getSession();
  if (!session) { window.location.href = 'login.html'; return null; }

  // Refresh user data from store
  const freshUser = Store_getUser(session.username);
  if (!freshUser) { logout(); return null; }
  if (freshUser.status === 'suspended') { logout(); return null; }

  // Update session with latest store data
  session.data = freshUser;
  session.name = freshUser.name;
  session.avatar = freshUser.avatar;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  if (requiredRole && session.role !== requiredRole) {
    window.location.href = dashboardFor(session.role);
    return null;
  }
  return session;
}

function dashboardFor(role) {
  const map = { worker: 'dashboard-worker.html', investor: 'dashboard-investor.html', admin: 'dashboard-admin.html' };
  return map[role] || 'login.html';
}

// ── Topbar renderer ────────────────────────────────────────────────────────
function renderTopbar(session) {
  const bar = document.getElementById('topbar');
  if (!bar) return;
  bar.innerHTML = `
    <a href="index.html" class="tb-logo"><span class="tb-logo-icon">⬡</span> ShiftTokens</a>
    <div style="margin-left:16px;display:flex;align-items:center;gap:6px;background:rgba(0,229,160,0.1);border:1px solid rgba(0,229,160,0.25);padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;color:var(--green)">
      <span class="pulse-dot" style="width:6px;height:6px;background:var(--green);border-radius:50%;display:inline-block;animation:pulseDot 2s infinite"></span> Web3 Live
    </div>
    <div class="tb-right">
      <span class="tb-avatar">${session.avatar}</span>
      <span class="tb-name">${session.name}</span>
      <span class="tb-role-badge tb-role-${session.role}">${session.role.charAt(0).toUpperCase()+session.role.slice(1)}</span>
      <button class="tb-logout" onclick="logout()">Logout</button>
    </div>`;
}

// ── Format helpers (shared) ────────────────────────────────────────────────
function fmt(n)   { return '₹' + Math.round(n).toLocaleString('en-IN'); }
function fmtPct(n){ return (Math.round(n * 10) / 10) + '%'; }
function getGreeting() { const h = new Date().getHours(); return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; }
