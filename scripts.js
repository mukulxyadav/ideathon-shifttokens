/* =====================
   ShiftTokens – scripts.js
   ===================== */

// ─── Navbar scroll effect ─────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ─── Hamburger menu ──────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('active');
});
// Close on nav link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
  });
});

// ─── Animated counter for hero stats ─────────────
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-target'), 10);
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current);
  }, 16);
}

// ─── Intersection Observer utility ───────────────
function onVisible(selector, callback, threshold = 0.2) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        callback(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold });
  document.querySelectorAll(selector).forEach(el => observer.observe(el));
}

// Trigger hero stat counters when hero enters view
onVisible('[data-target]', el => animateCounter(el), 0.5);

// ─── Step animations ──────────────────────────────
onVisible('.step', el => {
  const steps = document.querySelectorAll('.step');
  steps.forEach((step, i) => {
    setTimeout(() => step.classList.add('visible'), i * 150);
  });
}, 0.1);

// ─── Sector bars animation ────────────────────────
onVisible('.sector-fill', el => {
  el.classList.add('animated');
});

// ─── Modal logic ──────────────────────────────────
const modalOverlay = document.getElementById('modalOverlay');
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modalClose');
const modalIcon = document.getElementById('modalIcon');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalForm = document.getElementById('modalForm');

function openModal(type) {
  if (type === 'worker') {
    modalIcon.textContent = '🛵';
    modalTitle.textContent = 'Join as a Gig Worker';
    modalDesc.textContent = 'List your first shift and get instant cash in minutes. No credit check, no bank required.';
  } else {
    modalIcon.textContent = '💼';
    modalTitle.textContent = 'Join as an Investor';
    modalDesc.textContent = 'Start investing in tokenized gig shifts and earn high-frequency returns on your capital.';
  }
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Buttons
['heroWorkerBtn', 'workerSignup'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', (e) => { e.preventDefault(); openModal('worker'); });
});
['heroInvestorBtn', 'investorSignup'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('click', (e) => { e.preventDefault(); openModal('investor'); });
});

// Token card hero button
const buyTokenBtn = document.querySelector('.btn-buy-token');
if (buyTokenBtn) buyTokenBtn.addEventListener('click', () => openModal('investor'));

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// Form submit
modalForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = modalForm.querySelector('button[type="submit"]');
  btn.textContent = '✅ You\'re on the list!';
  btn.style.background = 'linear-gradient(135deg, #00e5a0, #00b07a)';
  btn.disabled = true;
  setTimeout(closeModal, 2000);
});

// ─── Smooth section reveal animations ────────────
const revealOptions = { threshold: 0.1, rootMargin: '0px 0px -60px 0px' };
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, revealOptions);

const revealEls = document.querySelectorAll(
  '.problem-grid, .pricing-grid, .market-grid, .revenue-cards, .benefits-grid, .example-flow, .factor-card'
);
revealEls.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(40px)';
  el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  revealObserver.observe(el);
});

// ─── Active nav link highlighting ─────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navAnchors.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => navObserver.observe(s));

// Add active nav style via JS
const styleTag = document.createElement('style');
styleTag.textContent = `.nav-links a.active { color: var(--accent-primary) !important; }`;
document.head.appendChild(styleTag);

// ─── Token card live update effect ───────────────
const progressPct = document.querySelector('.progress-pct');
const progressFill = document.querySelector('.progress-fill');
let currentPct = 68;
setInterval(() => {
  if (currentPct < 95) {
    currentPct += Math.floor(Math.random() * 2);
    if (progressPct) progressPct.textContent = `${currentPct}%`;
    if (progressFill) progressFill.style.width = `${currentPct}%`;
  }
}, 4000);

// ─── Ripple effect on primary buttons ────────────
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    ripple.style.cssText = `
      position:absolute; border-radius:50%; background:rgba(255,255,255,0.3);
      width:${Math.max(rect.width, rect.height) * 2}px;
      height:${Math.max(rect.width, rect.height) * 2}px;
      left:${e.clientX - rect.left - rect.width}px;
      top:${e.clientY - rect.top - rect.height}px;
      pointer-events:none;
      animation:rippleAnim 0.6s ease forwards;
    `;
    if (window.getComputedStyle(this).position === 'static') {
      this.style.position = 'relative';
    }
    this.style.overflow = 'hidden';
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes rippleAnim {
    from { transform: scale(0); opacity: 1; }
    to { transform: scale(1); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);

// ─── Scroll to top on logo click ─────────────────
document.querySelector('.nav-logo').addEventListener('click', (e) => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
