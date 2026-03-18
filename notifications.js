/**
 * ShiftTokens – notifications.js
 * Cross-dashboard toast + bell notification system.
 * Include after store.js and auth.js on dashboard pages.
 */

const NOTIF_KEY = 'st_notifs';
const MAX_NOTIFS = 50;

// ── Storage ────────────────────────────────────────────────────────────────
function Notif_getAll() {
  try { return JSON.parse(localStorage.getItem(NOTIF_KEY)) || []; } catch { return []; }
}
function Notif_save(arr) { localStorage.setItem(NOTIF_KEY, JSON.stringify(arr.slice(0, MAX_NOTIFS))); }

function Notif_push(userId, type, title, message) {
  const arr = Notif_getAll();
  arr.unshift({ id: Date.now(), userId, type, title, message, time: new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true}), read: false });
  Notif_save(arr);
}

function Notif_getForUser(userId) {
  return Notif_getAll().filter(n => n.userId === userId || n.userId === 'all');
}

function Notif_markRead(userId) {
  const arr = Notif_getAll().map(n => (n.userId === userId || n.userId === 'all') ? {...n, read:true} : n);
  Notif_save(arr);
}

function Notif_countUnread(userId) {
  return Notif_getForUser(userId).filter(n => !n.read).length;
}

// ── Auto-generate platform notifications based on store activity ───────────
function Notif_generateForUser(userId) {
  const existing = Notif_getForUser(userId);
  if (existing.length > 2) return; // already seeded

  const user = Store_getUser(userId);
  if (!user) return;

  if (user.role === 'worker') {
    const myShifts = Store_getShifts(s => s.workerId === userId && s.status === 'funding');
    myShifts.slice(0,2).forEach(sh => {
      Notif_push(userId, 'invest', '💰 New Investment!', `An investor funded ${sh.fundingPct}% of your "${sh.name}" shift! You may receive cash soon.`);
    });
    const completed = Store_getShifts(s => s.workerId === userId && s.status === 'completed');
    if (completed.length > 0) {
      Notif_push(userId, 'success', '🎉 Shift Settled!', `Your "${completed[0].name}" shift was settled. Check your earnings!`);
    }
    Notif_push(userId, 'tip', '💡 Tip', 'Tokenize your peak-hour shifts for higher upfront payments!');
  }

  if (user.role === 'investor') {
    const myPos = Store_getShifts(() => true).filter(sh => sh.investors.some(i => i.investorId === userId));
    if (myPos.length > 0) {
      Notif_push(userId, 'success', '✅ Portfolio Active', `You have ${myPos.length} active token position(s). Track them in My Portfolio.`);
    }
    const funding = Store_getShifts(s => s.status === 'funding');
    if (funding.length > 0) {
      Notif_push(userId, 'hot', '🔥 Hot Shift!', `"${funding[0].name}" is filling fast — only ${100 - funding[0].fundingPct}% slots left!`);
    }
    Notif_push(userId, 'tip', '💡 Diversify', 'Spread investments across 3+ shifts to reduce risk.');
  }
}

// ── Toast UI ───────────────────────────────────────────────────────────────
(function injectToastStyles() {
  if (document.getElementById('__st_toast_css')) return;
  const s = document.createElement('style');
  s.id = '__st_toast_css';
  s.textContent = `
  #st-toast-container{position:fixed;bottom:24px;right:24px;z-index:99999;display:flex;flex-direction:column;gap:14px;pointer-events:none;}
  .st-toast{background:rgba(22,28,54,0.95);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:16px 20px 16px 16px;width:340px;pointer-events:all;
    display:flex;align-items:flex-start;gap:14px;box-shadow:0 10px 40px rgba(0,0,0,0.8);animation:stSlideIn .4s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;cursor:pointer;position:relative;overflow:hidden;}
  .st-toast::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--accent, #6c63ff);border-radius:16px 0 0 16px;}
  .st-toast.leaving{animation:stSlideOut .3s ease forwards;}
  .st-toast-icon{font-size:24px;flex-shrink:0;margin-top:2px;background:rgba(255,255,255,0.05);width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:50%;}
  .st-toast-body{flex:1;padding-right:8px;}
  .st-toast-title{font-size:14px;font-weight:700;color:#fff;margin-bottom:4px;letter-spacing:0.3px;}
  .st-toast-msg{font-size:13px;color:#a0a8cc;line-height:1.5;font-weight:400;}
  .st-toast-close{position:absolute;top:12px;right:12px;color:#555f8a;font-size:16px;cursor:pointer;width:24px;height:24px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.04);border-radius:50%;border:none;transition:.2s;}
  .st-toast-close:hover{color:#fff;background:rgba(255,77,106,0.2);}
  .st-toast.t-success::before{background:#00e5a0;}
  .st-toast.t-success .st-toast-icon{background:rgba(0,229,160,0.1);}
  .st-toast.t-error::before{background:#ff4d6a;}
  .st-toast.t-error .st-toast-icon{background:rgba(255,77,106,0.1);}
  .st-toast.t-invest::before{background:#6c63ff;}
  .st-toast.t-invest .st-toast-icon{background:rgba(108,99,255,0.1);}
  .st-toast.t-hot::before{background:#ff8c42;}
  .st-toast.t-hot .st-toast-icon{background:rgba(255,140,66,0.1);}
  .st-toast.t-info::before{background:#00d4ff;}
  .st-toast.t-info .st-toast-icon{background:rgba(0,212,255,0.1);}
  @keyframes stSlideIn{from{opacity:0;transform:translateY(30px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}
  @keyframes stSlideOut{to{opacity:0;transform:translateX(50px) scale(0.95)}}

  /* Bell button */
  .notif-bell-btn{position:relative;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:50%;width:36px;height:36px;
    cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;transition:.25s;flex-shrink:0;}
  .notif-bell-btn:hover{background:rgba(108,99,255,0.12);border-color:rgba(108,99,255,0.3);}
  .notif-bell-count{position:absolute;top:-4px;right:-4px;background:#ff4d6a;color:#fff;font-size:10px;font-weight:700;min-width:16px;height:16px;
    border-radius:8px;display:flex;align-items:center;justify-content:center;padding:0 3px;border:2px solid #060812;}
  .notif-bell-count:empty{display:none;}
  /* Bell wave animation when unread */
  .notif-bell-btn.has-unread{animation:bellWave 2s ease infinite;}
  @keyframes bellWave{0%,100%{transform:rotate(0)}10%{transform:rotate(10deg)}20%{transform:rotate(-8deg)}30%{transform:rotate(6deg)}40%{transform:rotate(0)}}

  /* Notif dropdown */
  .notif-dropdown{position:absolute;top:calc(100% + 14px);right:-10px;background:rgba(22,28,54,0.95);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.1);border-radius:16px;
    width:340px;max-height:480px;overflow-y:auto;z-index:99999;box-shadow:0 10px 40px rgba(0,0,0,0.8);padding:8px 0;animation:ddIn .3s cubic-bezier(0.175,0.885,0.32,1.275) both;text-align:left;display:flex;flex-direction:column;cursor:default;}
  @keyframes ddIn{from{opacity:0;transform:translateY(10px) scale(0.95)}to{opacity:1;transform:translateY(0) scale(1)}}
  .notif-dropdown-title{font-size:13px;font-weight:700;color:#fff;text-transform:uppercase;letter-spacing:1px;padding:12px 20px 8px;border-bottom:1px solid rgba(255,255,255,0.05);margin-bottom:4px;display:flex;justify-content:space-between;align-items:center;}
  .notif-item{padding:14px 20px;border-bottom:1px solid rgba(255,255,255,0.04);cursor:pointer;transition:.2s;display:flex;flex-direction:column;gap:4px;}
  .notif-item:hover{background:rgba(255,255,255,0.05);}
  .notif-item:last-child{border-bottom:none;}
  .notif-item-title{font-size:14px;font-weight:700;color:#fff;display:flex;align-items:center;gap:6px;}
  .notif-item-msg{font-size:13px;color:#a0a8cc;line-height:1.5;font-weight:400;}
  .notif-item-time{font-size:11px;color:#555f8a;margin-top:2px;font-weight:600;}
  .notif-item.unread{position:relative;background:rgba(108,99,255,0.08);}
  .notif-item.unread::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--accent,#6c63ff);}
  .notif-empty{text-align:center;padding:40px 20px;color:#555f8a;font-size:14px;font-weight:600;}
  }`;
  document.head.appendChild(s);
  // Create container
  const c = document.createElement('div');
  c.id = 'st-toast-container';
  document.body.appendChild(c);
})();

const _icons = { success:'✅', error:'❌', invest:'💰', hot:'🔥', tip:'💡', info:'ℹ️', warning:'⚠️' };

function showToast(type, title, message, duration = 4500) {
  const container = document.getElementById('st-toast-container');
  if (!container) return;
  const t = document.createElement('div');
  t.className = `st-toast t-${type}`;
  t.innerHTML = `
    <div class="st-toast-icon">${_icons[type]||'🔔'}</div>
    <div class="st-toast-body"><div class="st-toast-title">${title}</div><div class="st-toast-msg">${message}</div></div>
    <button class="st-toast-close" onclick="this.closest('.st-toast').remove()">✕</button>`;
  container.appendChild(t);
  setTimeout(() => { t.classList.add('leaving'); setTimeout(() => t.remove(), 350); }, duration);
}

// ── Bell icon in topbar ────────────────────────────────────────────────────
function renderBellIcon(userId) {
  Notif_generateForUser(userId);
  const count = Notif_countUnread(userId);
  return `
    <div class="notif-bell-btn ${count > 0 ? 'has-unread' : ''}" id="bellBtn" onclick="toggleBell('${userId}')">
      🔔
      <span class="notif-bell-count" id="bellCount">${count > 0 ? (count > 9 ? '9+' : count) : ''}</span>
    </div>`;
}

let _bellOpen = false;
function toggleBell(userId) {
  const existing = document.getElementById('notifDropdown');
  if (existing) { existing.remove(); _bellOpen = false; return; }
  _bellOpen = true;

  const bell = document.getElementById('bellBtn');
  Notif_markRead(userId);
  document.getElementById('bellCount').textContent = '';
  bell.classList.remove('has-unread');

  const notifs = Notif_getForUser(userId);
  const dd = document.createElement('div');
  dd.id = 'notifDropdown';
  dd.className = 'notif-dropdown';
  dd.innerHTML = `<div class="notif-dropdown-title">Notifications</div>` +
    (notifs.length === 0
      ? '<div class="notif-empty">All caught up! 🎉</div>'
      : notifs.slice(0,15).map(n => `
        <div class="notif-item ${n.read?'':'unread'}">
          <div class="notif-item-title">${n.title}</div>
          <div class="notif-item-msg">${n.message}</div>
          <div class="notif-item-time">${n.time}</div>
        </div>`).join(''));

  bell.style.position = 'relative';
  bell.appendChild(dd);

  setTimeout(() => {
    document.addEventListener('click', function h(e) {
      if (!dd.contains(e.target) && e.target !== bell) { dd.remove(); _bellOpen = false; document.removeEventListener('click', h); }
    });
  }, 100);
}
