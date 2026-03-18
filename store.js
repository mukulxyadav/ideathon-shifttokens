/**
 * ShiftTokens – store.js
 * Central localStorage state management.
 * All dashboards read/write through these functions.
 * Data persists across page refreshes.
 */

const STORE_KEY = 'st_data';
const ts = () => new Date().toLocaleString('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:true });

// ── Seed (first-run initial data) ──────────────────────────────────────────
function _seed() {
  return {
    nextId: 2000,
    users: {
      ramesh: { username:'ramesh', password:'worker123', role:'worker',   name:'Ramesh Kumar', avatar:'🛵', email:'ramesh@email.com', platform:'Zomato',  location:'Bangalore', rating:4.8, status:'active',      kycVerified:true,  joinedDate:'Jan 2025', balance:18450, upfrontReceived:5340, totalShifts:127, tokensSold:34 },
      priya:  { username:'priya',  password:'worker123', role:'worker',   name:'Priya Sharma',  avatar:'🚴', email:'priya@email.com',  platform:'Swiggy',  location:'Mumbai',    rating:4.6, status:'active',      kycVerified:true,  joinedDate:'Feb 2025', balance:14200, upfrontReceived:3800, totalShifts:98,  tokensSold:22 },
      vikram: { username:'vikram', password:'worker123', role:'worker',   name:'Vikram Patel',  avatar:'🛵', email:'vikram@gig.io',   platform:'Ola',     location:'Delhi',     rating:4.2, status:'suspended',   kycVerified:true,  joinedDate:'Dec 2024', balance:9800,  upfrontReceived:2100, totalShifts:67,  tokensSold:15 },
      arjun:  { username:'arjun',  password:'invest123', role:'investor', name:'Arjun Mehta',   avatar:'💼', email:'arjun@invest.co', status:'active',      kycVerified:true,  joinedDate:'Mar 2025', walletBalance:50000, totalInvested:12400, totalReturns:2284 },
      sneha:  { username:'sneha',  password:'invest123', role:'investor', name:'Sneha Reddy',   avatar:'📈', email:'sneha@fin.com',   status:'kyc_pending', kycVerified:false, joinedDate:'Mar 2025', walletBalance:30000, totalInvested:8750,  totalReturns:1855 },
      admin:  { username:'admin',  password:'admin123',  role:'admin',    name:'Admin User',    avatar:'🛡️', email:'admin@shifttokens.com', status:'active', kycVerified:true, joinedDate:'Jan 2025' },
    },
    shifts: {
      'SH001': { id:'SH001', workerId:'ramesh', name:'Morning Rounds',  platform:'Zomato', location:'Bangalore', estimatedEarning:610, tokenizedPct:20, upfrontPaid:119, fundingPct:100, status:'completed', actualEarning:610, createdAt:'Yesterday 6:00 AM', investors:[{investorId:'arjun', amount:122, ownedPct:20}] },
      'SH002': { id:'SH002', workerId:'priya',  name:'Rainy Day Rush',  platform:'Swiggy', location:'Mumbai',    estimatedEarning:780, tokenizedPct:20, upfrontPaid:153, fundingPct:100, status:'completed', actualEarning:780, createdAt:'3 days ago',       investors:[{investorId:'arjun', amount:156, ownedPct:20}] },
      'SH003': { id:'SH003', workerId:'ramesh', name:'Lunch Express',   platform:'Zomato', location:'Bangalore', estimatedEarning:520, tokenizedPct:20, upfrontPaid:102, fundingPct:45,  status:'funding',   actualEarning:null, createdAt:'Today 8:00 AM',   investors:[{investorId:'arjun', amount:46,  ownedPct:9}] },
      'SH004': { id:'SH004', workerId:'ramesh', name:'Dinner Rush',     platform:'Zomato', location:'Bangalore', estimatedEarning:700, tokenizedPct:20, upfrontPaid:137, fundingPct:68,  status:'funding',   actualEarning:null, createdAt:'Today 5:00 PM',   investors:[{investorId:'sneha', amount:95,  ownedPct:13.6}] },
      'SH005': { id:'SH005', workerId:'priya',  name:'Weekend Special', platform:'Swiggy', location:'Mumbai',    estimatedEarning:850, tokenizedPct:15, upfrontPaid:124, fundingPct:42,  status:'funding',   actualEarning:null, createdAt:'Sat 11:00 AM',    investors:[{investorId:'arjun', amount:180, ownedPct:21.2}] },
    },
    transactions: [
      { id:'TXN001', type:'payout',  from:'platform', to:'ramesh', shiftId:'SH001', amount:488, fee:0,    desc:'Shift completed – Morning Rounds',    time:'Yesterday 9:00 PM', status:'success' },
      { id:'TXN002', type:'upfront', from:'platform', to:'ramesh', shiftId:'SH001', amount:119, fee:2.4,  desc:'Tokens sold – Morning Rounds (20%)',   time:'Yesterday 6:30 AM', status:'success' },
      { id:'TXN003', type:'return',  from:'platform', to:'arjun',  shiftId:'SH001', amount:118, fee:2.44, desc:'Token return – Morning Rounds (20%)',  time:'Yesterday 9:00 PM', status:'success' },
      { id:'TXN004', type:'invest',  from:'arjun',    to:'platform',shiftId:'SH001', amount:122, fee:0,   desc:'Tokens purchased – Morning Rounds',   time:'Yesterday 6:00 AM', status:'success' },
      { id:'TXN005', type:'payout',  from:'platform', to:'priya',  shiftId:'SH002', amount:624, fee:0,    desc:'Shift completed – Rainy Day Rush',    time:'3 days ago',        status:'success' },
      { id:'TXN006', type:'upfront', from:'platform', to:'priya',  shiftId:'SH002', amount:153, fee:3.12, desc:'Tokens sold – Rainy Day Rush (20%)',  time:'3 days ago',        status:'success' },
      { id:'TXN007', type:'return',  from:'platform', to:'arjun',  shiftId:'SH002', amount:150, fee:3.12, desc:'Token return – Rainy Day Rush (20%)', time:'3 days ago',        status:'success' },
      { id:'TXN008', type:'invest',  from:'arjun',    to:'platform',shiftId:'SH002', amount:156, fee:0,   desc:'Tokens purchased – Rainy Day Rush',   time:'3 days ago',        status:'success' },
      { id:'TXN009', type:'invest',  from:'arjun',    to:'platform',shiftId:'SH003', amount:46,  fee:0,   desc:'Tokens purchased – Lunch Express',    time:'Today 8:30 AM',     status:'success' },
      { id:'TXN010', type:'invest',  from:'sneha',    to:'platform',shiftId:'SH004', amount:95,  fee:0,   desc:'Tokens purchased – Dinner Rush',      time:'Today 5:30 PM',     status:'success' },
      { id:'TXN011', type:'invest',  from:'arjun',    to:'platform',shiftId:'SH005', amount:180, fee:0,   desc:'Tokens purchased – Weekend Special',  time:'Sat 12:00 PM',      status:'success' },
    ],
  };
}

// ── Core read/write ────────────────────────────────────────────────────────
function Store_load()  { try { const d = localStorage.getItem(STORE_KEY); return d ? JSON.parse(d) : null; } catch { return null; } }
function Store_save(s) { localStorage.setItem(STORE_KEY, JSON.stringify(s)); }
function Store_get()   { return Store_load() || _seed(); }
function Store_reset() { localStorage.removeItem(STORE_KEY); location.reload(); }

// ── User ───────────────────────────────────────────────────────────────────
function Store_getUser(username) { return Store_get().users[username] || null; }
function Store_getAllUsers()      { return Object.values(Store_get().users); }

function Store_updateUser(username, patch) {
  const s = Store_get();
  if (!s.users[username]) return;
  s.users[username] = { ...s.users[username], ...patch };
  Store_save(s);
  // If this is the current session user, update session too
  const sess = JSON.parse(localStorage.getItem('st_session') || 'null');
  if (sess && sess.username === username) {
    sess.data = s.users[username];
    localStorage.setItem('st_session', JSON.stringify(sess));
  }
}

function Store_suspendUser(username) {
  Store_updateUser(username, { status: 'suspended' });
  // Kill their session if active
  const sess = JSON.parse(localStorage.getItem('st_session') || 'null');
  if (sess && sess.username === username) localStorage.removeItem('st_session');
}
function Store_restoreUser(username)  { Store_updateUser(username, { status: 'active' }); }
function Store_approveKYC(username)   { Store_updateUser(username, { status: 'active', kycVerified: true }); }
function Store_rejectUser(username)   { Store_updateUser(username, { status: 'suspended' }); }

// Validate login against store
function Store_login(username, password) {
  const s = Store_get();
  const user = s.users[username];
  if (!user) return { ok: false, error: 'User not found.' };
  if (user.password !== password) return { ok: false, error: 'Incorrect password.' };
  if (user.status === 'suspended') return { ok: false, error: 'Your account has been suspended. Contact support.' };
  if (user.role === 'investor' && user.status === 'kyc_pending') return { ok: true, user, kyc: true };
  return { ok: true, user };
}

// ── Shifts ─────────────────────────────────────────────────────────────────
function Store_getShifts(filterFn) {
  const s = Store_get();
  let list = Object.values(s.shifts);
  if (filterFn) list = list.filter(filterFn);
  return list.sort((a, b) => b.id.localeCompare(a.id));
}
function Store_getShift(id) { return Store_get().shifts[id] || null; }

function Store_createShift(workerId, name, platform, location, estimatedEarning, pct, shiftDate) {
  const s = Store_get();
  const id = 'SH' + (++s.nextId);
  const tv     = Math.round(estimatedEarning * pct / 100);
  const fee    = Math.round(tv * 0.02 * 100) / 100;
  const upfront = Math.round(tv - fee);

  s.shifts[id] = {
    id, workerId, name, platform, location, estimatedEarning, tokenizedPct: pct,
    upfrontPaid: upfront, fundingPct: 100, status: 'listing',
    actualEarning: null, createdAt: ts(), investors: [], shiftDate: shiftDate || '',
  };

  // Credit upfront to worker immediately
  const u = s.users[workerId];
  u.balance         = (u.balance         || 0) + upfront;
  u.upfrontReceived = (u.upfrontReceived || 0) + upfront;
  u.tokensSold      = (u.tokensSold      || 0) + 1;

  // Transaction log
  s.transactions.unshift({
    id: 'TXN' + (++s.nextId), type: 'upfront', from: 'platform', to: workerId,
    shiftId: id, amount: upfront, fee,
    desc: `Tokens sold – ${name} (${pct}%)`, time: ts(), status: 'success',
  });
  Store_save(s);
  return { shiftId: id, upfront };
}

function Store_investInShift(shiftId, investorId, amount) {
  const s = Store_get();
  const shift    = s.shifts[shiftId];
  const investor = s.users[investorId];
  if (!shift || !investor) return { ok: false, error: 'Not found.' };
  if (shift.status === 'completed' || shift.status === 'cancelled') return { ok: false, error: 'Shift is no longer accepting investments.' };
  if (amount <= 0) return { ok: false, error: 'Enter a valid amount.' };
  if (investor.walletBalance < amount) return { ok: false, error: `Insufficient balance. Available: ₹${investor.walletBalance.toLocaleString()}` };

  const ownedPct = Math.round((amount / shift.estimatedEarning) * 1000) / 10; // 1 decimal
  const newFundingPct = Math.min(100, shift.fundingPct + ownedPct);

  shift.investors.push({ investorId, amount, ownedPct });
  shift.fundingPct = Math.round(newFundingPct);
  if (shift.fundingPct >= 100) shift.status = 'active';
  else shift.status = 'funding';

  investor.walletBalance = (investor.walletBalance || 0) - amount;
  investor.totalInvested  = (investor.totalInvested  || 0) + amount;

  s.transactions.unshift({
    id: 'TXN' + (++s.nextId), type: 'invest', from: investorId, to: 'platform',
    shiftId, amount, fee: 0, desc: `Tokens purchased – ${shift.name} (${ownedPct}%)`,
    time: ts(), status: 'success',
  });
  Store_save(s);
  return { ok: true, ownedPct, newFundingPct: shift.fundingPct };
}

function Store_completeShift(shiftId, actualEarning) {
  const s = Store_get();
  const shift = s.shifts[shiftId];
  if (!shift || shift.status === 'completed') return { ok: false };
  shift.status = 'completed';
  shift.actualEarning = actualEarning;
  shift.completedAt = ts();

  // Worker gets their remaining % share
  const workerPct = (100 - shift.tokenizedPct) / 100;
  const workerAmt = Math.round(actualEarning * workerPct);
  const worker = s.users[shift.workerId];
  if (worker) {
    worker.balance     = (worker.balance     || 0) + workerAmt;
    worker.totalShifts = (worker.totalShifts || 0) + 1;
    s.transactions.unshift({ id:'TXN'+(++s.nextId), type:'payout', from:'platform', to:shift.workerId, shiftId, amount:workerAmt, fee:0, desc:`Shift completed – ${shift.name}`, time:ts(), status:'success' });
  }

  // Each investor gets their proportional share
  shift.investors.forEach(inv => {
    const gross = actualEarning * (inv.ownedPct / 100);
    const fee   = Math.round(gross * 0.02 * 100) / 100;
    const net   = Math.round(gross - fee);
    const inv_user = s.users[inv.investorId];
    if (inv_user) {
      inv_user.walletBalance = (inv_user.walletBalance || 0) + net;
      inv_user.totalReturns  = (inv_user.totalReturns  || 0) + net;
      s.transactions.unshift({ id:'TXN'+(++s.nextId), type:'return', from:'platform', to:inv.investorId, shiftId, amount:net, fee, desc:`Token return – ${shift.name} (${inv.ownedPct}%)`, time:ts(), status:'success' });
    }
  });
  Store_save(s);
  return { ok: true };
}

function Store_cancelShift(shiftId) {
  const s = Store_get();
  const shift = s.shifts[shiftId];
  if (!shift) return;
  shift.status = 'cancelled';
  shift.cancelledAt = ts();
  // Refund all investors
  shift.investors.forEach(inv => {
    const u = s.users[inv.investorId];
    if (u) {
      u.walletBalance   = (u.walletBalance   || 0) + inv.amount;
      u.totalInvested   = Math.max(0, (u.totalInvested || 0) - inv.amount);
      s.transactions.unshift({ id:'TXN'+(++s.nextId), type:'refund', from:'platform', to:inv.investorId, shiftId, amount:inv.amount, fee:0, desc:`Refund – ${shift.name} cancelled`, time:ts(), status:'success' });
    }
  });
  Store_save(s);
}

function Store_approveShift(shiftId) {
  const s = Store_get();
  if (s.shifts[shiftId]) { s.shifts[shiftId].status = 'funding'; Store_save(s); }
}

// ── Transactions ───────────────────────────────────────────────────────────
function Store_getTransactions(filterFn) {
  const s = Store_get();
  let list = s.transactions || [];
  if (filterFn) list = list.filter(filterFn);
  return list.slice(0, 100);
}

// ── Platform stats ─────────────────────────────────────────────────────────
function Store_getPlatformStats() {
  const s   = Store_get();
  const users = Object.values(s.users);
  const shifts  = Object.values(s.shifts);
  const txns  = s.transactions || [];
  const totalVol = txns.filter(t => t.type === 'invest').reduce((a, t) => a + t.amount, 0);
  const totalFee = txns.filter(t => t.fee > 0).reduce((a, t) => a + t.fee, 0);
  return {
    totalUsers:       users.filter(u => u.role !== 'admin').length,
    workers:          users.filter(u => u.role === 'worker').length,
    investors:        users.filter(u => u.role === 'investor').length,
    activeShifts:     shifts.filter(sh => ['listing','funding','active'].includes(sh.status)).length,
    completedShifts:  shifts.filter(sh => sh.status === 'completed').length,
    cancelledShifts:  shifts.filter(sh => sh.status === 'cancelled').length,
    pendingKYC:       users.filter(u => u.status === 'kyc_pending').length,
    suspended:        users.filter(u => u.status === 'suspended' && u.role !== 'admin').length,
    totalVolume:      totalVol,
    totalFees:        Math.round(totalFee),
    totalTxns:        txns.length,
    allUsers:         users,
    allShifts:        shifts,
    allTxns:          txns,
  };
}

// ── Initialise on load ─────────────────────────────────────────────────────
(function() { if (!Store_load()) Store_save(_seed()); })();
