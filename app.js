/* ========== FOCUSSHIELD CYBER AI - app.js ========== */
'use strict';

// ============================================================
// CONSTANTS & CONFIG
// ============================================================
const PROFESSIONS = [
  'Student','Teenager','Homemaker / Ghar ki wife','Government Job',
  'Private Job','Marketing','Sales','Accounts','Teacher',
  'Farmer / Kisan','Player / Sports','Business Owner','Shop Owner',
  'Freelancer','Senior Citizen','Parent (Baby/Child)','Other'
];

const PERMISSIONS = [
  {id:'sms',label:'SMS Access',icon:'✉️',risk:3},
  {id:'accessibility',label:'Accessibility',icon:'♿',risk:3},
  {id:'notification',label:'Notifications',icon:'🔔',risk:2},
  {id:'overlay',label:'Screen Overlay',icon:'📺',risk:3},
  {id:'deviceAdmin',label:'Device Admin',icon:'🔑',risk:3},
  {id:'unknown',label:'Unknown Source',icon:'⚠️',risk:3},
  {id:'camera',label:'Camera Access',icon:'📷',risk:1},
  {id:'contacts',label:'Contacts',icon:'👥',risk:2},
  {id:'location',label:'Location',icon:'📍',risk:1},
  {id:'storage',label:'Full Storage',icon:'💾',risk:2},
];

const FRAUD_KEYWORDS = ['login','verify','update-kyc','kyc','free','reward','cashback',
  'lottery','winner','urgent','blocked','account-suspended','bank-update','apk','download',
  'claim','gift','bonus','otp','password','paytm-kyc','sbi-update','pan-update','prize',
  'congratulations','selected','win','refund','unblock'];

const SHORTENERS = ['bit.ly','tinyurl','t.co','shorturl','cutt.ly','rebrand.ly','is.gd',
  'ow.ly','goo.gl','tiny.cc','snip.ly'];

const BANK_WORDS = ['sbi','hdfc','icici','axis','kotak','pnb','bob','union','canara',
  'paytm','phonepe','gpay','googlepay','bhim','npci'];

const MISSPELLINGS = ['paytrn','paytmn','hdfcbank','sbibank','goglepay','phnepe','googlpay'];

const QUOTES = [
  "Focus is the art of knowing what to ignore. — James Clear",
  "The successful warrior is the average man, with laser-like focus. — Bruce Lee",
  "You have power over your mind - not outside events. — Marcus Aurelius",
  "Concentration is the root of all higher abilities. — Bruce Lee",
  "Where focus goes, energy flows. — Tony Robbins",
  "Discipline is choosing between what you want now and what you want most.",
  "Ek ek step - ek ek din. Ye journey tumhari hai. 🛡️",
  "Cyber safe raho, focused raho, successful raho. 💪",
  "Aaj ka focus kal ki success hai. 🎯"
];

const OTP_TIPS = [
  {icon:'🚫',title:'OTP kisi ko mat batayein',text:'Bank, police, company - koi bhi real organization OTP nahi maangti phone par.'},
  {icon:'🏦',title:'Bank kabhi OTP nahi maangta',text:'Agar koi bank employee bolke OTP maange - ye fraud hai. Turant call katein.'},
  {icon:'💸',title:'UPI PIN refund ke liye nahi hota',text:'Paise bhejne ke liye PIN dete hain, paise receive karne ke liye nahi. Ye common trap hai.'},
  {icon:'📱',title:'Screen sharing app install na karein',text:'AnyDesk, TeamViewer kisi ke kehne par install na karein. Fraudster aapka screen dekh sakta hai.'},
  {icon:'📥',title:'Unknown APK install na karein',text:'WhatsApp ya kisi link se bheja APK install karna bahut dangerous hai.'},
  {icon:'☎️',title:'Fake customer care se bachein',text:'Google par customer care number dhundne ki jagah official website ya app use karein.'},
  {icon:'🌐',title:'Official app/website use karein',text:'Bank apps sirf official store se download karein. URL check zaroor karein.'},
];

const SCAM_EXAMPLES = [
  {title:'KYC Update Scam',desc:'Call aata hai - "Aapka account band hoga. KYC ke liye OTP batayein." Bank kabhi aisa nahi karta.'},
  {title:'Electricity Bill Scam',desc:'Message aata hai - "Bill nahi bhara, bijli kategi. Is link par pay karein." Fake link hoti hai.'},
  {title:'Lottery/Prize Scam',desc:'"Aapne 50 lakh jeeta! Processing fee bhejein." Koi prize nahi hota, ye fraud hai.'},
  {title:'Fake Refund Scam',desc:'"Aapka refund process karne ke liye OTP aur PIN chahiye." UPI PIN kisi ko mat batao.'},
  {title:'Parcel Scam',desc:'"Aapka parcel customs mein ruka hai. Tax bhejein." Real agencies card nahi accept karti.'},
];

const ACHIEVEMENTS_DEF = [
  {id:'first_goal',icon:'🎯',name:'First Goal Created',desc:'Pehli baar goal banaya'},
  {id:'first_scan',icon:'🔍',name:'First Fraud Scan',desc:'Pehla fraud link scan kiya'},
  {id:'otp_learner',icon:'🔒',name:'OTP Safety Learner',desc:'OTP safety section visit kiya'},
  {id:'app_checker',icon:'📱',name:'App Checker',desc:'Suspicious app scan kiya'},
  {id:'streak_3',icon:'🔥',name:'3 Day Streak',desc:'3 din lagatar focus session'},
  {id:'streak_7',icon:'⚡',name:'7 Day Streak',desc:'7 din lagatar focus kiya'},
  {id:'phone_champ',icon:'🏆',name:'Phone Control Champ',desc:'5+ focus sessions complete'},
  {id:'cyber_champ',icon:'🛡️',name:'Cyber Safety Champ',desc:'10+ fraud links scan kiye'},
  {id:'productivity',icon:'💪',name:'Profession Productivity',desc:'AI prompts use kiye'},
];

// ============================================================
// STATE
// ============================================================
let currentStep = 1;
let selectedProfession = '';
let focusTimer = null;
let focusRemaining = 25 * 60;
let focusTotal = 25 * 60;
let focusRunning = false;
let appStartTime = null;
let pageVisible = true;
let deferredInstallPrompt = null;
const totalSteps = 3;

// ============================================================
// LOCAL STORAGE HELPERS
// ============================================================
const LS = {
  get: (k, def = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} }
};

function getProfile() { return LS.get('focusShieldUserProfile'); }
function saveProfile(p) { LS.set('focusShieldUserProfile', p); }

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initServiceWorker();
  initInstallPrompt();
  buildStepIndicator();
  buildProfessionGrid();
  buildPermissionGrid();
  initPageVisibility();
  checkOnboarding();
  setDefaultDate();
  checkTheme();
});

function checkOnboarding() {
  const profile = getProfile();
  if (profile) {
    document.getElementById('onboarding-screen').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    initApp();
  }
}

function initApp() {
  updateDashboard();
  renderPrompts();
  renderOTPSafety();
  renderAchievements();
  renderGoals();
  renderFraudHistory();
  renderAppScanHistory();
  updateUsageDisplay();
  setMotivationalQuote();
  updateNotifStatus();
  startUsageTracking();

  // Award OTP learner badge if OTP screen is visited
  document.getElementById('screen-otp-safety').addEventListener('click', () => {
    awardAchievement('otp_learner');
  }, { once: true });
}

function setDefaultDate() {
  const dateInput = document.getElementById('goalDate');
  if (dateInput) {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    dateInput.value = d.toISOString().split('T')[0];
  }
}

// ============================================================
// SERVICE WORKER
// ============================================================
function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(reg => {
      console.log('SW registered:', reg.scope);
    }).catch(err => console.log('SW error:', err));
  }
}

// ============================================================
// PWA INSTALL
// ============================================================
function initInstallPrompt() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('install-btn');
    btn.classList.add('show');
    btn.onclick = async () => {
      btn.classList.remove('show');
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') showToast('✅ App install ho rahi hai!', 'success');
      deferredInstallPrompt = null;
    };
  });
}

// ============================================================
// STEP INDICATOR
// ============================================================
function buildStepIndicator() {
  const container = document.getElementById('stepIndicator');
  container.innerHTML = '';
  for (let i = 1; i <= totalSteps; i++) {
    const dot = document.createElement('div');
    dot.className = 'step-dot' + (i === 1 ? ' active' : '');
    dot.id = 'dot-' + i;
    container.appendChild(dot);
  }
}

function updateStepIndicator(step) {
  for (let i = 1; i <= totalSteps; i++) {
    const dot = document.getElementById('dot-' + i);
    if (!dot) continue;
    dot.className = 'step-dot' + (i < step ? ' done' : i === step ? ' active' : '');
  }
}

// ============================================================
// ONBOARDING
// ============================================================
function buildProfessionGrid() {
  const grid = document.getElementById('professionGrid');
  grid.innerHTML = '';
  PROFESSIONS.forEach(p => {
    const chip = document.createElement('div');
    chip.className = 'profession-chip';
    chip.textContent = p;
    chip.onclick = () => {
      document.querySelectorAll('.profession-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      selectedProfession = p;
      document.getElementById('otherProfessionWrap').style.display = p === 'Other' ? 'block' : 'none';
    };
    grid.appendChild(chip);
  });
}

function nextStep(step) {
  // Validate
  if (step === 2) {
    const name = document.getElementById('ob-name').value.trim();
    const age = document.getElementById('ob-age').value;
    if (!name) { showToast('⚠️ Naam likhein please', 'warning'); return; }
    if (!age) { showToast('⚠️ Age group choose karein', 'warning'); return; }
  }
  if (step === 3) {
    if (!selectedProfession) { showToast('⚠️ Profession select karein', 'warning'); return; }
    if (selectedProfession === 'Other' && !document.getElementById('ob-other-profession').value.trim()) {
      showToast('⚠️ Apna profession likhein', 'warning'); return;
    }
  }

  document.getElementById('step' + currentStep).classList.remove('active');
  currentStep = step;
  const stepEl = document.getElementById('step' + step);
  if (stepEl) {
    stepEl.classList.add('active');
    updateStepIndicator(step);
  }
}

function completeOnboarding() {
  const goal = document.getElementById('ob-goal').value;
  const time = document.getElementById('ob-time').value;
  const limit = document.getElementById('ob-limit').value;
  if (!goal) { showToast('⚠️ Goal select karein', 'warning'); return; }

  const profession = selectedProfession === 'Other'
    ? document.getElementById('ob-other-profession').value.trim()
    : selectedProfession;

  const profile = {
    name: document.getElementById('ob-name').value.trim(),
    age: document.getElementById('ob-age').value,
    profession,
    goal,
    dailyTime: time,
    dailyLimit: parseInt(limit),
    createdAt: Date.now()
  };

  saveProfile(profile);
  document.getElementById('onboarding-screen').style.display = 'none';
  document.getElementById('main-app').style.display = 'block';
  showToast('🎉 Welcome ' + profile.name + '! FocusShield ready hai.', 'success');
  initApp();
}

// ============================================================
// SCREEN NAVIGATION
// ============================================================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.querySelectorAll('.sidebar-item').forEach(s => s.classList.remove('active'));

  const screen = document.getElementById('screen-' + id);
  if (screen) screen.classList.add('active');

  // Update nav
  document.querySelectorAll('.nav-item').forEach(n => {
    if (n.getAttribute('onclick')?.includes(id)) n.classList.add('active');
  });
  document.querySelectorAll('.sidebar-item').forEach(s => {
    if (s.getAttribute('onclick')?.includes(id)) s.classList.add('active');
  });

  // Screen-specific updates
  if (id === 'dashboard') updateDashboard();
  if (id === 'achievements') renderAchievements();
  if (id === 'goals') renderGoals();
  if (id === 'fraud-scanner') renderFraudHistory();
  if (id === 'settings') updateSettingsPage();
  if (id === 'focus') setMotivationalQuote();
  window.scrollTo(0, 0);
}

// ============================================================
// DASHBOARD
// ============================================================
function updateDashboard() {
  const profile = getProfile();
  if (!profile) return;

  // Welcome
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Subah' : hour < 17 ? 'Dopahar' : 'Shaam';
  document.getElementById('welcome-heading').textContent = greeting + ' ka Namaste! 👋';
  document.getElementById('welcome-date').textContent = new Date().toLocaleDateString('hi-IN', {weekday:'long',day:'numeric',month:'long'});
  document.getElementById('dash-name').textContent = profile.name;
  document.getElementById('dash-goal').textContent = profile.goal;
  document.getElementById('dash-profession').textContent = '💼 ' + profile.profession;

  // Stats
  const scans = LS.get('focusShieldFraudLinkScans', []);
  const appScans = LS.get('focusShieldAppScans', []);
  const sessions = LS.get('focusShieldFocusSessions', []);
  const goals = LS.get('focusShieldGoals', []);
  const todayUsage = getTodayUsage();

  document.getElementById('stat-today').textContent = formatTime(todayUsage);
  document.getElementById('stat-scans').textContent = scans.length + appScans.length;
  document.getElementById('stat-focus').textContent = sessions.length;
  document.getElementById('stat-goals').textContent = goals.filter(g => !g.completed).length;

  // Safety score
  const score = calcSafetyScore(scans, sessions, appScans);
  animateScore(score);

  // Usage bar
  updateUsageDisplay();

  // Today's prompt
  const prompts = getPromptsForProfession(profile);
  if (prompts.length > 0) {
    const idx = new Date().getDate() % prompts.length;
    document.getElementById('dashPrompt').textContent = prompts[idx].text.substring(0, 120) + '...';
  }

  // Badges
  const achievements = LS.get('focusShieldAchievements', {});
  const unlocked = ACHIEVEMENTS_DEF.filter(a => achievements[a.id]);
  const dashBadges = document.getElementById('dashBadges');
  if (unlocked.length === 0) {
    dashBadges.innerHTML = '<div style="color:var(--text-muted);font-size:13px">Koi badge nahi mila abhi tak. Shuru karein!</div>';
  } else {
    dashBadges.innerHTML = unlocked.map(a =>
      `<div style="font-size:24px" title="${a.name}">${a.icon}</div>`
    ).join('');
  }

  // Limit display
  document.getElementById('usageLimit').textContent = 'Limit: ' + profile.dailyLimit + 'h';
}

function calcSafetyScore(scans, sessions, appScans) {
  let score = 10; // base
  score += Math.min(scans.length * 5, 30);
  score += Math.min(sessions.length * 4, 30);
  score += Math.min(appScans.length * 3, 15);
  const achievements = LS.get('focusShieldAchievements', {});
  score += Object.keys(achievements).length * 2;
  return Math.min(score, 100);
}

function animateScore(score) {
  const ring = document.getElementById('scoreRing');
  const num = document.getElementById('scoreNum');
  const label = document.getElementById('scoreLabel');
  const circ = 213.6;
  const offset = circ - (score / 100) * circ;

  ring.style.strokeDashoffset = offset;
  ring.style.stroke = score >= 70 ? '#00d4aa' : score >= 40 ? '#ffd93d' : '#ff6b6b';
  num.textContent = score;
  label.textContent = score >= 70 ? '🛡️ Cyber Safe!' : score >= 40 ? '⚠️ Aur improve karein' : '❗ Shuru karein';
}

// ============================================================
// PAGE VISIBILITY & USAGE TRACKING
// ============================================================
function initPageVisibility() {
  appStartTime = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveUsageChunk();
      appStartTime = null;
    } else {
      appStartTime = Date.now();
    }
  });
  window.addEventListener('beforeunload', saveUsageChunk);
}

function startUsageTracking() {
  setInterval(updateUsageDisplay, 30000); // update every 30s
}

function saveUsageChunk() {
  if (!appStartTime) return;
  const elapsed = Math.floor((Date.now() - appStartTime) / 1000);
  appStartTime = Date.now();
  if (elapsed < 2) return;

  const today = getTodayKey();
  const history = LS.get('focusShieldUsageHistory', {});
  history[today] = (history[today] || 0) + elapsed;
  LS.set('focusShieldUsageHistory', history);
  LS.set('focusShieldTodayUsage', (LS.get('focusShieldTodayUsage', 0) + elapsed));
  LS.set('focusShieldTotalUsage', (LS.get('focusShieldTotalUsage', 0) + elapsed));
}

function getTodayUsage() {
  saveUsageChunk();
  if (appStartTime) appStartTime = Date.now(); // reset chunk
  const today = getTodayKey();
  const history = LS.get('focusShieldUsageHistory', {});
  return history[today] || 0;
}

function getTodayKey() {
  return new Date().toISOString().split('T')[0];
}

function updateUsageDisplay() {
  const usage = getTodayUsage();
  const profile = getProfile();
  const limit = profile ? profile.dailyLimit * 3600 : 7200;
  const pct = Math.min((usage / limit) * 100, 100);
  const fill = document.getElementById('usageBarFill');
  const label = document.getElementById('usageLabel');
  if (fill) {
    fill.style.width = pct + '%';
    fill.className = 'usage-bar-fill' + (pct > 80 ? ' danger' : pct > 60 ? ' warning' : '');
  }
  if (label) label.textContent = 'Aaj: ' + formatTime(usage);
  const statToday = document.getElementById('stat-today');
  if (statToday) statToday.textContent = formatTime(usage);
}

function formatTime(seconds) {
  if (seconds < 60) return seconds + 's';
  const m = Math.floor(seconds / 60);
  if (m < 60) return m + 'm';
  return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
}

// ============================================================
// FRAUD LINK SCANNER
// ============================================================
function scanFraudLink() {
  const input = document.getElementById('fraudUrlInput').value.trim();
  if (!input) { showToast('⚠️ URL enter karein', 'warning'); return; }

  const url = input.toLowerCase();
  const reasons = [];
  let riskScore = 0;

  // HTTPS check
  if (!input.startsWith('https://')) {
    reasons.push('HTTP use ho raha hai (HTTPS nahi) - insecure connection');
    riskScore += 20;
  }

  // Short URL
  if (SHORTENERS.some(s => url.includes(s))) {
    reasons.push('Short URL service use ho rahi hai - original destination hidden hai');
    riskScore += 25;
  }

  // Fraud keywords
  const foundKeywords = FRAUD_KEYWORDS.filter(k => url.includes(k));
  if (foundKeywords.length > 0) {
    reasons.push('Suspicious keywords: ' + foundKeywords.slice(0,4).join(', '));
    riskScore += foundKeywords.length * 10;
  }

  // Bank misspellings
  const foundMisspell = MISSPELLINGS.filter(m => url.includes(m));
  if (foundMisspell.length > 0) {
    reasons.push('Fake bank/brand name detected (misspelled): ' + foundMisspell.join(', '));
    riskScore += 35;
  }

  // APK download
  if (url.endsWith('.apk') || url.includes('.apk?') || url.includes('/apk/')) {
    reasons.push('APK file download link - malware risk bahut zyada hai');
    riskScore += 40;
  }

  // Excessive numbers
  const nums = (url.match(/\d/g) || []).length;
  if (nums > 10) {
    reasons.push('URL mein bahut zyada numbers hain (' + nums + ')');
    riskScore += 15;
  }

  // Excessive hyphens
  const hyphens = (url.match(/-/g) || []).length;
  if (hyphens > 4) {
    reasons.push('Bahut zyada hyphens (' + hyphens + ') - suspicious pattern');
    riskScore += 15;
  }

  // Very long URL
  if (url.length > 150) {
    reasons.push('URL bahut lamba hai (' + url.length + ' chars) - data chhupane ki koshish');
    riskScore += 10;
  }

  // Reward words
  const rewardWords = ['free','win','reward','prize','lottery','cashback','lucky','selected'];
  const foundReward = rewardWords.filter(w => url.includes(w));
  if (foundReward.length > 0) {
    reasons.push('Fake reward/prize keywords: ' + foundReward.join(', '));
    riskScore += 20;
  }

  // IP address in URL
  if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(url)) {
    reasons.push('IP address use ho raha hai domain ki jagah - very suspicious');
    riskScore += 30;
  }

  // Multiple subdomains
  try {
    const parsed = new URL(input.startsWith('http') ? input : 'https://' + input);
    const parts = parsed.hostname.split('.');
    if (parts.length > 4) {
      reasons.push('Bahut zyada subdomains (' + parts.length + ') - fake domain pattern');
      riskScore += 20;
    }
    // Bank word in non-bank domain
    const foundBankWord = BANK_WORDS.filter(b => parsed.hostname.includes(b));
    if (foundBankWord.length > 0 && !parsed.hostname.endsWith('.com') && !parsed.hostname.endsWith('.in')) {
      reasons.push('Bank ka naam domain mein hai lekin official TLD nahi: ' + foundBankWord.join(', '));
      riskScore += 30;
    }
  } catch {}

  // Determine level
  riskScore = Math.min(riskScore, 100);
  let level, emoji, advice;
  if (riskScore === 0) {
    level = 'safe'; emoji = '✅'; advice = 'Yeh link safe lagta hai. Phir bhi careful rahein.';
  } else if (riskScore <= 25) {
    level = 'medium'; emoji = '⚠️'; advice = 'Kuch minor concerns hain. Dhyan se open karein.';
  } else if (riskScore <= 55) {
    level = 'high'; emoji = '🚨'; advice = 'High risk! Is link par click na karein bina verify kiye.';
  } else {
    level = 'dangerous'; emoji = '☠️'; advice = 'DANGEROUS! Bilkul mat kholein. Fraud ka strong indication hai.';
  }

  if (reasons.length === 0) reasons.push('Koi obvious fraud pattern nahi mila');

  // Show result
  const resultDiv = document.getElementById('fraudScanResult');
  resultDiv.style.display = 'block';
  resultDiv.className = 'scan-result ' + level;
  resultDiv.innerHTML = `
    <div class="result-badge">${emoji} ${level.toUpperCase()} RISK (Score: ${riskScore}/100)</div>
    <div style="font-size:14px;font-weight:600;margin-bottom:8px">${advice}</div>
    <ul class="result-reasons">
      ${reasons.map(r => '<li>' + r + '</li>').join('')}
    </ul>
    <div style="margin-top:12px;padding:10px;background:rgba(0,0,0,0.2);border-radius:8px;font-size:12px;color:var(--text-muted)">
      💡 <strong>Safe Steps:</strong> OTP/password kabhi mat dein. Official website manually kholein. 
      Suspicious links cybercrime.gov.in par report karein.
    </div>
  `;

  // Save to history
  const scans = LS.get('focusShieldFraudLinkScans', []);
  scans.unshift({ url: input, level, score: riskScore, date: Date.now(), reasons });
  if (scans.length > 50) scans.pop();
  LS.set('focusShieldFraudLinkScans', scans);

  // Achievement
  awardAchievement('first_scan');
  const allScans = LS.get('focusShieldFraudLinkScans', []);
  if (allScans.length >= 10) awardAchievement('cyber_champ');

  renderFraudHistory();
  showToast(emoji + ' Scan complete! ' + level.toUpperCase() + ' risk detected.', level === 'safe' ? 'success' : 'warning');
}

function renderFraudHistory() {
  const container = document.getElementById('fraudHistoryContainer');
  const scans = LS.get('focusShieldFraudLinkScans', []);
  if (scans.length === 0) {
    container.innerHTML = '<div style="color:var(--text-muted);font-size:13px;text-align:center;padding:20px">Koi scan history nahi hai</div>';
    return;
  }
  container.innerHTML = scans.slice(0, 20).map(s => `
    <div class="scan-history-item">
      <div class="scan-history-url">${escapeHtml(s.url)}</div>
      <div class="risk-tag ${s.level}">${s.level.toUpperCase()}</div>
      <div style="font-size:10px;color:var(--text-muted);flex-shrink:0">${timeAgo(s.date)}</div>
    </div>
  `).join('');
}

// ============================================================
// OTP SAFETY
// ============================================================
function renderOTPSafety() {
  // Tips
  const tipsContainer = document.getElementById('otpTipsContainer');
  tipsContainer.innerHTML = OTP_TIPS.map(t => `
    <div class="tip-card">
      <div class="tip-icon">${t.icon}</div>
      <div class="tip-text">
        <h4>${t.title}</h4>
        <p>${t.text}</p>
      </div>
    </div>
  `).join('');

  // Scam examples
  const scamsContainer = document.getElementById('scamExamplesContainer');
  scamsContainer.innerHTML = SCAM_EXAMPLES.map(s => `
    <div class="card mb-8" style="border-left:3px solid var(--red)">
      <div style="font-size:14px;font-weight:600;margin-bottom:4px">⚠️ ${s.title}</div>
      <div style="font-size:12px;color:var(--text-secondary)">${s.desc}</div>
    </div>
  `).join('');

  // Complaint message
  const profile = getProfile();
  const name = profile ? profile.name : '[Aapka Naam]';
  document.getElementById('complaintMsg').textContent =
    `Sir/Madam, mera naam ${name} hai. Mujhe ek fraudulent call/message aaya jisme mere se OTP/UPI PIN/bank details maangi gayi. Maine turant sab accounts block kar liye hain. Mujhe apna fraud case register karna hai. Mere saath ${new Date().toLocaleDateString('hi-IN')} ko fraud hua. Kripya meri madad karein. Dhanyawad.`;
}

function toggleEmergencySteps() {
  const steps = document.getElementById('emergencySteps');
  steps.classList.toggle('visible');
  if (steps.classList.contains('visible')) {
    steps.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    awardAchievement('otp_learner');
  }
}

function copyComplaintMsg() {
  const text = document.getElementById('complaintMsg').textContent;
  navigator.clipboard.writeText(text).then(() => {
    showToast('📋 Complaint message copied!', 'success');
  }).catch(() => {
    showToast('⚠️ Copy manually karein', 'warning');
  });
}

// ============================================================
// APP SCANNER
// ============================================================
function buildPermissionGrid() {
  const grid = document.getElementById('permissionGrid');
  if (!grid) return;
  grid.innerHTML = PERMISSIONS.map(p => `
    <div class="permission-toggle" id="perm-${p.id}" onclick="togglePermission('${p.id}')">
      <span class="pt-icon">${p.icon}</span>
      <span style="flex:1;font-size:12px">${p.label}</span>
      <span class="toggle-check">☐</span>
    </div>
  `).join('');
}

function togglePermission(id) {
  const el = document.getElementById('perm-' + id);
  el.classList.toggle('selected');
  const check = el.querySelector('.toggle-check');
  check.textContent = el.classList.contains('selected') ? '☑' : '☐';
}

async function processApk(event) {
  const file = event.target.files[0];
  if (!file) return;
  const infoDiv = document.getElementById('apkInfo');
  infoDiv.style.display = 'block';
  document.getElementById('apkFileName').textContent = '📦 ' + file.name;
  document.getElementById('apkFileSize').textContent = formatBytes(file.size);
  document.getElementById('apkHash').textContent = 'Calculating SHA-256...';

  try {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2,'0')).join('');
    document.getElementById('apkHash').textContent = 'SHA-256: ' + hashHex;
    showToast('✅ APK hash calculated!', 'success');
  } catch {
    document.getElementById('apkHash').textContent = 'Hash calculation failed';
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes/1024).toFixed(1) + ' KB';
  return (bytes/1048576).toFixed(1) + ' MB';
}

function scanApp() {
  const name = document.getElementById('appName').value.trim();
  const source = document.getElementById('appSource').value;
  const category = document.getElementById('appCategory').value;
  if (!name) { showToast('⚠️ App ka naam enter karein', 'warning'); return; }

  let riskScore = 0;
  const flags = [];

  // Source risk
  if (source === 'apk' || source === 'whatsapp' || source === 'website') {
    riskScore += 40;
    flags.push('Unknown/unofficial source se download - bahut dangerous');
  }
  if (source === 'other') { riskScore += 25; flags.push('Unknown source'); }

  // Category risk
  if (category === 'loan') { riskScore += 25; flags.push('Loan apps often have dangerous permissions'); }
  if (category === 'bank' || category === 'upi') {
    riskScore += 10;
    flags.push('Financial app - extra verification zaruri hai');
  }

  // Permission risk
  PERMISSIONS.forEach(p => {
    const el = document.getElementById('perm-' + p.id);
    if (el && el.classList.contains('selected')) {
      riskScore += p.risk * 8;
      flags.push(p.label + ' permission - risk level: ' + (p.risk >= 3 ? 'HIGH' : 'MEDIUM'));
    }
  });

  // Name analysis
  const nameLower = name.toLowerCase();
  const suspiciousNameWords = ['free','fast','quick','loan','reward','lottery','win','prize','hack','unlock'];
  const foundNameWords = suspiciousNameWords.filter(w => nameLower.includes(w));
  if (foundNameWords.length > 0) {
    riskScore += 20;
    flags.push('App name mein suspicious words: ' + foundNameWords.join(', '));
  }

  const bankCloneWords = [...BANK_WORDS];
  const foundClone = bankCloneWords.filter(b => nameLower.includes(b));
  if (foundClone.length > 0 && source !== 'playstore') {
    riskScore += 35;
    flags.push('Bank name use kar raha hai lekin official store se nahi - FAKE APP ho sakta hai!');
  }

  riskScore = Math.min(riskScore, 100);
  let level, emoji;
  if (riskScore <= 15) { level = 'low'; emoji = '✅'; }
  else if (riskScore <= 35) { level = 'medium'; emoji = '⚠️'; }
  else if (riskScore <= 65) { level = 'high'; emoji = '🚨'; }
  else { level = 'dangerous'; emoji = '☠️'; }

  if (flags.length === 0) flags.push('Koi obvious red flag nahi mila. Phir bhi careful rahein.');

  // Recommendations
  const recs = [];
  if (source === 'apk') recs.push('Is APK ko turant delete karein');
  if (riskScore > 50) recs.push('Is app ko uninstall karne par vichar karein');
  recs.push('App ki reviews Play Store par check karein');
  recs.push('Unnecessary permissions revoke karein');
  if (category === 'bank') recs.push('Sirf official bank website se download karein');

  const resultHtml = `
    <div class="scan-result ${level}" style="display:block;animation:slideUp 0.3s ease">
      <div class="result-badge">${emoji} ${level.toUpperCase()} RISK (${riskScore}/100)</div>
      <div style="font-size:14px;font-weight:600;margin-bottom:8px">"${escapeHtml(name)}" - ${level} risk app</div>
      <ul class="result-reasons">
        ${flags.map(f => '<li>' + f + '</li>').join('')}
      </ul>
      <div style="margin-top:12px">
        <div style="font-size:12px;font-weight:600;margin-bottom:6px;color:var(--accent-2)">✅ Recommended Actions:</div>
        <ul class="result-reasons">
          ${recs.map(r => '<li>' + r + '</li>').join('')}
        </ul>
      </div>
    </div>
  `;
  document.getElementById('appScanResult').innerHTML = resultHtml;

  // Save history
  const appScans = LS.get('focusShieldAppScans', []);
  appScans.unshift({ name, source, category, level, score: riskScore, date: Date.now() });
  if (appScans.length > 30) appScans.pop();
  LS.set('focusShieldAppScans', appScans);

  awardAchievement('app_checker');
  renderAppScanHistory();
  showToast(emoji + ' App scan complete: ' + level + ' risk', level === 'low' ? 'success' : 'warning');
}

function renderAppScanHistory() {
  const container = document.getElementById('appScanHistory');
  const scans = LS.get('focusShieldAppScans', []);
  if (scans.length === 0) {
    container.innerHTML = '<div style="color:var(--text-muted);font-size:13px;text-align:center;padding:16px">Koi scan history nahi</div>';
    return;
  }
  container.innerHTML = scans.slice(0,10).map(s => `
    <div class="scan-history-item">
      <div style="font-size:16px">📱</div>
      <div style="flex:1;font-size:13px">${escapeHtml(s.name)}</div>
      <div class="risk-tag ${s.level}">${s.level.toUpperCase()}</div>
      <div style="font-size:10px;color:var(--text-muted)">${timeAgo(s.date)}</div>
    </div>
  `).join('');
}

// ============================================================
// AI PROMPTS
// ============================================================
function getPromptsForProfession(profile) {
  const p = profile || getProfile() || {};
  const profession = p.profession || 'Student';
  const goal = p.goal || '[GOAL]';
  const time = p.dailyTime || '[TIME]';

  return [
    {
      id: 1,
      title: 'Daily Planning',
      tag: '📅 Planning',
      category: 'planning',
      text: `Main ${profession} hoon. Mera main goal ${goal} hai. Aaj mera available time ${time} hai. Mere liye simple daily plan banao jisme focus time, phone control, important task aur break included ho.`,
      vars: []
    },
    {
      id: 2,
      title: 'Phone Control',
      tag: '📵 Focus',
      category: 'focus',
      text: `Aaj mera phone use [USAGE_TIME] ho gaya hai. Main ${profession} hoon aur mera goal ${goal} hai. Mujhe next 3 hours ka distraction-free plan do.`,
      vars: ['USAGE_TIME']
    },
    {
      id: 3,
      title: 'Fraud Link Check',
      tag: '🔍 Cyber',
      category: 'cyber',
      text: `Mujhe ek suspicious link mila hai: [LINK]. Is link ko cyber safety ke hisaab se explain karo. Batao isme kya risk ho sakta hai aur mujhe kya safe steps lene chahiye. Main OTP/password kabhi share nahi karunga.`,
      vars: ['LINK']
    },
    {
      id: 4,
      title: 'OTP Fraud Help',
      tag: '🔒 OTP Safety',
      category: 'cyber',
      text: `Mujhe kisi ne OTP/UPI PIN/password maangne ke liye call/message kiya hai. Mujhe simple Hindi mein batao ki ye fraud ho sakta hai ya nahi, aur mujhe abhi kya steps lene chahiye.`,
      vars: []
    },
    {
      id: 5,
      title: 'Suspicious App',
      tag: '📱 App Safety',
      category: 'cyber',
      text: `Mere phone mein ek app suspicious lag rahi hai. App name: [APP_NAME], source: [SOURCE], permissions: [PERMISSIONS]. Is app ka risk analyze karo aur safe action plan do.`,
      vars: ['APP_NAME', 'SOURCE', 'PERMISSIONS']
    },
    {
      id: 6,
      title: 'Goal Breaker',
      tag: '🎯 Goals',
      category: 'goals',
      text: `Mera goal hai ${goal}. Main ${profession} hoon. Is goal ko small daily steps mein divide karo, jisme reminder, achievement aur phone-control rule included ho.`,
      vars: []
    },
    {
      id: 7,
      title: 'Emergency Control',
      tag: '🚨 Emergency',
      category: 'focus',
      text: `Mujhe abhi phone scrolling/distraction ka urge ho raha hai. Mujhe 10-minute emergency control plan do jisme breathing, water, walking, goal reminder aur replacement activity ho.`,
      vars: []
    },
    {
      id: 8,
      title: 'Night Review',
      tag: '🌙 Review',
      category: 'planning',
      text: `Aaj mera phone/app use [USAGE_TIME] raha. Maine ye tasks complete kiye: [COMPLETED_TASKS]. Main ${profession} hoon. Mujhe short review, achievement feedback aur kal ka better plan do.`,
      vars: ['USAGE_TIME', 'COMPLETED_TASKS']
    }
  ];
}

function renderPrompts() {
  const profile = getProfile();
  const prompts = getPromptsForProfession(profile);
  const favorites = LS.get('focusShieldFavoritePrompts', []);
  const container = document.getElementById('promptsContainer');

  container.innerHTML = prompts.map(p => {
    const isFav = favorites.includes(p.id);
    const hasVars = p.vars.length > 0;
    return `
      <div class="prompt-card" id="prompt-${p.id}">
        <div class="prompt-header">
          <span class="prompt-tag">${p.tag}</span>
          <div class="prompt-actions">
            <button class="btn btn-secondary btn-icon" onclick="toggleFavorite(${p.id})" title="Favorite" id="fav-${p.id}">
              ${isFav ? '❤️' : '🤍'}
            </button>
            ${hasVars ? `<button class="btn btn-secondary btn-icon" onclick="toggleVars(${p.id})" title="Fill Variables">✏️</button>` : ''}
            <button class="btn btn-primary btn-icon" onclick="copyPrompt(${p.id})" title="Copy">📋</button>
          </div>
        </div>
        <div class="prompt-text" id="ptext-${p.id}">${escapeHtml(p.text)}</div>
        ${hasVars ? `
          <div class="prompt-vars" id="pvars-${p.id}">
            ${p.vars.map(v => `
              <div style="flex:1;min-width:140px">
                <label class="form-label">${v}</label>
                <input type="text" class="form-input" id="pvar-${p.id}-${v}" placeholder="${v}..." 
                  oninput="updatePromptFill(${p.id})" style="font-size:12px;padding:8px">
              </div>
            `).join('')}
          </div>
          <div class="prompt-filled" id="pfilled-${p.id}"></div>
        ` : ''}
        <div style="font-size:11px;color:var(--text-muted);margin-top:6px">${p.title}</div>
      </div>
    `;
  }).join('');
}

function toggleFavorite(id) {
  const favorites = LS.get('focusShieldFavoritePrompts', []);
  const idx = favorites.indexOf(id);
  if (idx === -1) favorites.push(id); else favorites.splice(idx, 1);
  LS.set('focusShieldFavoritePrompts', favorites);
  const btn = document.getElementById('fav-' + id);
  if (btn) btn.textContent = favorites.includes(id) ? '❤️' : '🤍';
  awardAchievement('productivity');
  showToast(favorites.includes(id) ? '❤️ Favorite mein add kiya' : '🤍 Favorite se hata diya', 'success');
}

function toggleVars(id) {
  const varsDiv = document.getElementById('pvars-' + id);
  if (!varsDiv) return;
  const isVisible = varsDiv.style.display === 'flex';
  varsDiv.style.display = isVisible ? 'none' : 'flex';
}

function updatePromptFill(id) {
  const prompts = getPromptsForProfession();
  const prompt = prompts.find(p => p.id === id);
  if (!prompt) return;
  let filled = prompt.text;
  prompt.vars.forEach(v => {
    const input = document.getElementById('pvar-' + id + '-' + v);
    if (input && input.value) filled = filled.replace('[' + v + ']', input.value);
  });
  const filledDiv = document.getElementById('pfilled-' + id);
  if (filledDiv) {
    filledDiv.style.display = 'block';
    filledDiv.textContent = filled;
  }
}

function copyPrompt(id) {
  const filledDiv = document.getElementById('pfilled-' + id);
  const textDiv = document.getElementById('ptext-' + id);
  const text = (filledDiv && filledDiv.style.display !== 'none' && filledDiv.textContent)
    ? filledDiv.textContent : textDiv.textContent;
  navigator.clipboard.writeText(text).then(() => {
    showToast('📋 Prompt copied! ChatGPT/Gemini mein paste karein.', 'success');
  }).catch(() => showToast('⚠️ Manual copy karein', 'warning'));
}

// ============================================================
// GOALS
// ============================================================
function openGoalModal() {
  document.getElementById('goalModal').classList.add('open');
}

function closeGoalModal() {
  document.getElementById('goalModal').classList.remove('open');
  ['goalTitle','goalTime','goalReminder'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}

function saveGoal() {
  const title = document.getElementById('goalTitle').value.trim();
  const category = document.getElementById('goalCategory').value;
  const time = document.getElementById('goalTime').value;
  const date = document.getElementById('goalDate').value;
  const reminder = document.getElementById('goalReminder').value;

  if (!title) { showToast('⚠️ Goal title likhein', 'warning'); return; }

  const goals = LS.get('focusShieldGoals', []);
  const newGoal = {
    id: Date.now(),
    title, category, time: parseInt(time) || 30,
    date, reminder, progress: 0, completed: false,
    createdAt: Date.now()
  };
  goals.unshift(newGoal);
  LS.set('focusShieldGoals', goals);

  if (reminder) scheduleReminder(newGoal);
  closeGoalModal();
  renderGoals();
  awardAchievement('first_goal');
  showToast('🎯 Goal save ho gaya!', 'success');
}

function renderGoals() {
  const goals = LS.get('focusShieldGoals', []);
  const container = document.getElementById('goalsContainer');
  if (goals.length === 0) {
    container.innerHTML = `
      <div class="card" style="text-align:center;padding:32px">
        <div style="font-size:48px;margin-bottom:12px">🎯</div>
        <div style="color:var(--text-muted);font-size:14px">Abhi koi goal nahi hai.<br>+ Add karein aur shuru karein!</div>
      </div>
    `;
    return;
  }
  container.innerHTML = goals.map(g => {
    const pct = Math.min(g.progress, 100);
    const catEmoji = {focus:'⏱️',cyber:'🛡️',health:'💪',study:'📚',finance:'💰',other:'🎯'}[g.category] || '🎯';
    return `
      <div class="goal-card">
        <div class="goal-header">
          <div class="goal-title">${catEmoji} ${escapeHtml(g.title)}</div>
          <div style="display:flex;gap:6px">
            <button class="btn btn-success btn-sm" onclick="incrementGoal(${g.id})">+10%</button>
            <button class="btn btn-secondary btn-icon btn-sm" onclick="deleteGoal(${g.id})">🗑️</button>
          </div>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${pct}%"></div>
        </div>
        <div class="goal-meta">
          <span>${pct}% complete</span>
          <span>⏱️ ${g.time} min/day</span>
          ${g.date ? '<span>📅 ' + g.date + '</span>' : ''}
        </div>
      </div>
    `;
  }).join('');

  // Update focus screen
  const firstActive = goals.find(g => !g.completed);
  const focusGoalText = document.getElementById('focusGoalText');
  if (focusGoalText && firstActive) {
    focusGoalText.textContent = firstActive.title;
  }
}

function incrementGoal(id) {
  const goals = LS.get('focusShieldGoals', []);
  const goal = goals.find(g => g.id === id);
  if (!goal) return;
  goal.progress = Math.min((goal.progress || 0) + 10, 100);
  if (goal.progress >= 100) { goal.completed = true; showToast('🎉 Goal complete! Badhai ho!', 'success'); }
  LS.set('focusShieldGoals', goals);
  renderGoals();
}

function deleteGoal(id) {
  const goals = LS.get('focusShieldGoals', []).filter(g => g.id !== id);
  LS.set('focusShieldGoals', goals);
  renderGoals();
  showToast('🗑️ Goal delete ho gaya', 'success');
}

function scheduleReminder(goal) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  // In-app reminder simulation (real scheduling needs backend/native)
  showToast('🔔 Reminder set: ' + goal.reminder, 'success');
}

// ============================================================
// FOCUS TIMER
// ============================================================
function setTimer(minutes) {
  if (focusRunning) return;
  focusRemaining = minutes * 60;
  focusTotal = minutes * 60;
  updateTimerDisplay();
  document.querySelectorAll('.timer-preset').forEach(p => {
    p.classList.toggle('active', p.dataset.min == minutes);
  });
}

function openCustomTimer() {
  document.getElementById('customTimerModal').classList.add('open');
}

function applyCustomTimer() {
  const mins = parseInt(document.getElementById('customMinutes').value);
  if (!mins || mins < 1) { showToast('⚠️ Valid minutes enter karein', 'warning'); return; }
  document.getElementById('customTimerModal').classList.remove('open');
  setTimer(mins);
  document.querySelectorAll('.timer-preset').forEach(p => p.classList.remove('active'));
  document.querySelector('[data-min="0"]').classList.add('active');
}

function toggleFocus() {
  if (focusRunning) {
    pauseFocus();
  } else {
    startFocus();
  }
}

function startFocus() {
  focusRunning = true;
  document.getElementById('focusStartBtn').textContent = '⏸️ Pause';
  document.getElementById('timerStatus').textContent = 'Focused...';
  focusTimer = setInterval(() => {
    focusRemaining--;
    updateTimerDisplay();
    if (focusRemaining <= 0) completeFocus();
  }, 1000);
}

function pauseFocus() {
  focusRunning = false;
  clearInterval(focusTimer);
  document.getElementById('focusStartBtn').textContent = '▶️ Resume';
  document.getElementById('timerStatus').textContent = 'Paused';
}

function resetTimer() {
  focusRunning = false;
  clearInterval(focusTimer);
  const activePre = document.querySelector('.timer-preset.active');
  const mins = activePre ? parseInt(activePre.dataset.min) || 25 : 25;
  focusRemaining = mins * 60;
  focusTotal = mins * 60;
  updateTimerDisplay();
  document.getElementById('focusStartBtn').textContent = '▶️ Start Focus';
  document.getElementById('timerStatus').textContent = 'Ready';
}

function completeFocus() {
  focusRunning = false;
  clearInterval(focusTimer);
  document.getElementById('timerStatus').textContent = '✅ Complete!';
  document.getElementById('focusStartBtn').textContent = '▶️ Start Focus';

  // Save session
  const sessions = LS.get('focusShieldFocusSessions', []);
  sessions.push({ date: Date.now(), duration: Math.floor(focusTotal / 60), todayKey: getTodayKey() });
  LS.set('focusShieldFocusSessions', sessions);

  // Check achievements
  awardAchievement('phone_champ'); // will check count in awardAchievement
  checkStreakAchievements(sessions);

  showToast('🎉 Focus session complete! +1 Achievement point', 'success');
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('FocusShield', { body: '✅ Focus session complete! Aap badiya kar rahe hain.', icon: '🛡️' });
  }
  resetTimer();
}

function checkStreakAchievements(sessions) {
  const keys = [...new Set(sessions.map(s => s.todayKey))];
  if (keys.length >= 3) awardAchievement('streak_3');
  if (keys.length >= 7) awardAchievement('streak_7');
  if (sessions.length >= 5) awardAchievement('phone_champ');
}

function updateTimerDisplay() {
  const m = String(Math.floor(focusRemaining / 60)).padStart(2, '0');
  const s = String(focusRemaining % 60).padStart(2, '0');
  document.getElementById('timerDisplay').textContent = m + ':' + s;
  const pct = focusTotal > 0 ? (focusRemaining / focusTotal) : 1;
  const circ = 552.9;
  const offset = circ * (1 - pct);
  document.getElementById('timerProgress').style.strokeDashoffset = offset;
}

function setMotivationalQuote() {
  const el = document.getElementById('motivationalQuote');
  if (el) el.textContent = '💬 ' + QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

// ============================================================
// ACHIEVEMENTS
// ============================================================
function awardAchievement(id) {
  const achievements = LS.get('focusShieldAchievements', {});
  if (!achievements[id]) {
    achievements[id] = { unlockedAt: Date.now() };
    LS.set('focusShieldAchievements', achievements);
    const def = ACHIEVEMENTS_DEF.find(a => a.id === id);
    if (def) showToast('🏆 New Badge: ' + def.name + ' ' + def.icon, 'success');
  }
}

function renderAchievements() {
  const achievements = LS.get('focusShieldAchievements', {});
  const unlocked = Object.keys(achievements).length;
  const total = ACHIEVEMENTS_DEF.length;

  document.getElementById('achTotal').textContent = unlocked + '/' + total;

  const grid = document.getElementById('achievementGrid');
  grid.innerHTML = ACHIEVEMENTS_DEF.map(a => {
    const isUnlocked = !!achievements[a.id];
    const date = isUnlocked ? new Date(achievements[a.id].unlockedAt).toLocaleDateString('hi-IN') : '';
    return `
      <div class="achievement-badge ${isUnlocked ? 'unlocked' : 'locked'}">
        <span class="badge-emoji">${a.icon}</span>
        <div class="badge-name">${a.name}</div>
        <div style="font-size:10px;color:var(--text-muted);margin-top:2px">${a.desc}</div>
        ${isUnlocked ? '<div class="badge-date">✅ ' + date + '</div>' : '<div class="badge-date">🔒 Locked</div>'}
      </div>
    `;
  }).join('');

  // Update dashboard badges
  const dashBadges = document.getElementById('dashBadges');
  if (dashBadges) {
    const unlockedDefs = ACHIEVEMENTS_DEF.filter(a => achievements[a.id]);
    if (unlockedDefs.length === 0) {
      dashBadges.innerHTML = '<div style="color:var(--text-muted);font-size:13px">Koi badge nahi mila abhi tak. Shuru karein!</div>';
    } else {
      dashBadges.innerHTML = unlockedDefs.map(a =>
        `<span title="${a.name}" style="font-size:24px">${a.icon}</span>`
      ).join('');
    }
  }
}

// ============================================================
// SETTINGS
// ============================================================
function updateSettingsPage() {
  const profile = getProfile();
  if (profile) {
    document.getElementById('profileSummary').textContent = profile.name + ' | ' + profile.profession;
    document.getElementById('edit-name').value = profile.name;
    document.getElementById('edit-goal').value = profile.goal;
    document.getElementById('edit-limit').value = profile.dailyLimit;
  }
  updateNotifStatus();
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  document.getElementById('darkModeToggle').checked = isDark;
}

function toggleTheme() {
  const isDark = document.getElementById('darkModeToggle').checked;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  LS.set('focusShieldTheme', isDark ? 'dark' : 'light');
}

function checkTheme() {
  const theme = LS.get('focusShieldTheme', 'dark');
  document.documentElement.setAttribute('data-theme', theme);
}

function openEditProfile() {
  document.getElementById('editProfileModal').classList.add('open');
}

function closeEditProfile() {
  document.getElementById('editProfileModal').classList.remove('open');
}

function saveEditProfile() {
  const profile = getProfile() || {};
  profile.name = document.getElementById('edit-name').value.trim() || profile.name;
  profile.goal = document.getElementById('edit-goal').value.trim() || profile.goal;
  profile.dailyLimit = parseInt(document.getElementById('edit-limit').value) || profile.dailyLimit;
  saveProfile(profile);
  closeEditProfile();
  updateDashboard();
  showToast('✅ Profile update ho gaya!', 'success');
}

function exportData() {
  const data = {};
  const keys = ['focusShieldUserProfile','focusShieldFraudLinkScans','focusShieldAppScans',
    'focusShieldGoals','focusShieldFocusSessions','focusShieldAchievements',
    'focusShieldUsageHistory','focusShieldFavoritePrompts'];
  keys.forEach(k => { const v = localStorage.getItem(k); if (v) data[k] = JSON.parse(v); });

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'focusshield-backup-' + new Date().toISOString().split('T')[0] + '.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('📤 Data export ho gaya!', 'success');
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      Object.keys(data).forEach(k => localStorage.setItem(k, JSON.stringify(data[k])));
      showToast('📥 Data import ho gaya! Refresh karein.', 'success');
      setTimeout(() => location.reload(), 1500);
    } catch {
      showToast('⚠️ Invalid backup file', 'error');
    }
  };
  reader.readAsText(file);
}

function clearScanHistory() {
  if (!confirm('Scan history delete karna chahte hain?')) return;
  LS.del('focusShieldFraudLinkScans');
  LS.del('focusShieldAppScans');
  renderFraudHistory();
  renderAppScanHistory();
  showToast('🗑️ Scan history clear ho gaya', 'success');
}

function confirmReset() {
  if (!confirm('⚠️ Sabhi data DELETE ho jayega. Sure hain?')) return;
  if (!confirm('Last chance! "OK" karo to sab data hat jayega.')) return;
  localStorage.clear();
  showToast('App reset ho raha hai...', 'success');
  setTimeout(() => location.reload(), 1000);
}

// ============================================================
// NOTIFICATIONS
// ============================================================
function requestNotificationPermission() {
  if (!('Notification' in window)) {
    showToast('⚠️ Browser notifications support nahi karta', 'warning');
    return;
  }
  Notification.requestPermission().then(perm => {
    updateNotifStatus();
    if (perm === 'granted') showToast('🔔 Notifications enabled!', 'success');
    else showToast('⚠️ Notification permission deny hua', 'warning');
  });
}

function updateNotifStatus() {
  const statusEl = document.getElementById('notifStatus');
  if (!statusEl) return;
  if (!('Notification' in window)) { statusEl.textContent = 'Not supported'; return; }
  const status = { granted: '✅ Enabled', denied: '❌ Blocked', default: '⚠️ Not set' };
  statusEl.textContent = status[Notification.permission] || 'Unknown';
}

// ============================================================
// UTILITIES
// ============================================================
function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  const icons = { success: '✅', error: '❌', warning: '⚠️' };
  toast.innerHTML = `<span>${icons[type] || '💬'}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(10px)'; toast.style.transition = 'all 0.3s'; setTimeout(() => toast.remove(), 300); }, 3500);
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (d > 0) return d + 'd ago';
  if (h > 0) return h + 'h ago';
  if (m > 0) return m + 'm ago';
  return 'just now';
}

// ============================================================
// KEYBOARD SUPPORT
// ============================================================
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const fraudInput = document.getElementById('fraudUrlInput');
    if (document.activeElement === fraudInput) scanFraudLink();
  }
});
