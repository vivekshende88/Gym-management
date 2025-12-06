/* ----------------------------------------------------
   IMPORTS
----------------------------------------------------- */
import { onAuth, login, register, logout, currentUser } from './auth.js';
import { Logger } from './logger.js';
import { renderMembers } from './members.js';
import { renderBilling } from './billing.js';
import { renderNotifs } from './notifications.js';

/* ----------------------------------------------------
   GLOBAL ELEMENTS
----------------------------------------------------- */
let chartMembers, chartRevenue, chartPackages;

const app = document.getElementById('app');
const pageTitle = document.getElementById('page-title');
const userEmail = document.getElementById('user-email');
const sidebar = document.getElementById('sidebar');
const navDashboard = document.getElementById('nav-dashboard');
const navMembers = document.getElementById('nav-members');
const navBilling = document.getElementById('nav-billing');
const navNotifs = document.getElementById('nav-notifs');
const navStore = document.getElementById('nav-store');
const logoutBtn = document.getElementById('logout');

/* ----------------------------------------------------
   THEME SYSTEM (LIGHT / DARK)
----------------------------------------------------- */
function applyTheme(mode) {
  if (mode === "dark") document.body.classList.add("dark");
  else document.body.classList.remove("dark");
}

const savedTheme = localStorage.getItem("gym-theme") || "light";
applyTheme(savedTheme);

/* ----------------------------------------------------
   LOGIN PAGE
----------------------------------------------------- */
function showLogin() {
  const t = document.getElementById('login-template');
  app.innerHTML = '';
  app.appendChild(t.content.cloneNode(true));
  pageTitle.textContent = 'Sign in';
  sidebar.setAttribute('aria-hidden', 'true');

  const form = document.getElementById('login-form');

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = form.querySelector('#email').value;
    const password = form.querySelector('#password').value;

    try {
      await login(email, password);
      await Logger.info("ui", "LOGIN", { email });
    } catch (err) {
      document.getElementById('login-msg').textContent = err.message;
    }
  });

  document.getElementById('show-register').addEventListener('click', async () => {
    const email = form.querySelector('#email').value;
    const password = form.querySelector('#password').value;

    try {
      await register(email, password);
      document.getElementById('login-msg').textContent = "Registered — signing you in...";
    } catch (err) {
      document.getElementById('login-msg').textContent = err.message;
    }
  });
}

/* ----------------------------------------------------
   DASHBOARD STATS (UPDATED)
----------------------------------------------------- */
async function loadDashboardStats() {
  const db = await import('./db.js');

  /* TOTAL MEMBERS */
  try {
    const members = await db.listMembers();
    document.getElementById('stat-members').textContent = members.length || 0;
  } catch {
    document.getElementById('stat-members').textContent = '--';
  }

  /* ACTIVE PACKAGES */
  try {
    const members = await db.listMembers();
    const active = members.filter(m => m.package && m.package !== "").length;
    document.getElementById('stat-packages').textContent = active;
  } catch {
    document.getElementById('stat-packages').textContent = '--';
  }

  /* PENDING BILLS */
  try {
    const bills = await db.listAllBills();
    const pending = bills.filter(b => b.status === "pending").length;
    document.getElementById('stat-pending').textContent = pending;
  } catch {
    document.getElementById('stat-pending').textContent = '--';
  }

  /* MONTHLY REVENUE */
  try {
    const bills = await db.listAllBills();
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    const monthlyBills = bills.filter(b => {
      const ts = b.createdAt?.toDate ? b.createdAt.toDate() : null;
      if (!ts) return false;
      return ts.getMonth() === month && ts.getFullYear() === year;
    });

    const revenue = monthlyBills.reduce((sum, b) => sum + Number(b.amount || 0), 0);
    document.getElementById('stat-revenue').textContent = revenue;
  } catch {
    document.getElementById('stat-revenue').textContent = '--';
  }
}

/* ----------------------------------------------------
   CHARTS (No Change)
----------------------------------------------------- */
async function loadCharts() {
  if (chartMembers) chartMembers.destroy();
  if (chartRevenue) chartRevenue.destroy();
  if (chartPackages) chartPackages.destroy();

  chartMembers = new Chart(document.getElementById('chartMembers'), {
    type: 'line',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul'],
      datasets: [{
        label: 'New Members',
        data: [12,19,15,22,30,28,35],
        borderWidth: 2,
        borderColor: '#4fa3ff',
        fill: false
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  chartRevenue = new Chart(document.getElementById('chartRevenue'), {
    type: 'bar',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul'],
      datasets: [{
        label: 'Revenue (₹)',
        data: [12000,15000,18000,16000,22000,24000,26000],
        backgroundColor: '#2563eb'
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });

  chartPackages = new Chart(document.getElementById('chartPackages'), {
    type: 'pie',
    data: {
      labels: ['Basic','Standard','Premium','VIP'],
      datasets: [{
        data: [40,30,20,10],
        backgroundColor: ['#2563eb','#16a34a','#f59e0b','#ef4444']
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

/* ----------------------------------------------------
   DASHBOARD PAGE
----------------------------------------------------- */
function showDashboard() {
  const t = document.getElementById('dashboard-template');
  app.innerHTML = '';
  app.appendChild(t.content.cloneNode(true));

  pageTitle.textContent = 'Dashboard';
  sidebar.removeAttribute('aria-hidden');

  loadDashboardStats();
  loadCharts();

  /* Re-bind theme toggle */
  const themeButton = document.getElementById("toggle-theme");
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const newMode = document.body.classList.contains("dark") ? "light" : "dark";
      applyTheme(newMode);
      localStorage.setItem("gym-theme", newMode);

      themeButton.textContent = newMode === "dark" ? "☀️" : "🌙";
    });

    themeButton.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  }
}

/* ----------------------------------------------------
   OTHER PAGES
----------------------------------------------------- */
async function showMembers() {
  app.innerHTML = '';
  pageTitle.textContent = 'Members';
  await renderMembers(app);
  sidebar.removeAttribute('aria-hidden');
}

async function showBilling() {
  app.innerHTML = '';
  pageTitle.textContent = 'Billing';
  await renderBilling(app, currentUser());
  sidebar.removeAttribute('aria-hidden');
}

async function showNotifs() {
  app.innerHTML = '';
  pageTitle.textContent = 'Notifications';
  await renderNotifs(app, currentUser());
  sidebar.removeAttribute('aria-hidden');
}

/* ----------------------------------------------------
   NAVIGATION
----------------------------------------------------- */
navDashboard.addEventListener('click', showDashboard);
navMembers.addEventListener('click', showMembers);
navBilling.addEventListener('click', showBilling);
navNotifs.addEventListener('click', showNotifs);

navStore.addEventListener('click', () => {
  app.innerHTML = `
    <div class="card">
      <h3>Store (coming soon)</h3>
      <p class="small">Supplement store will be added soon.</p>
    </div>`;
  pageTitle.textContent = 'Store';
});

logoutBtn.addEventListener('click', async () => {
  try {
    await logout();
  } catch {}
});

/* ----------------------------------------------------
   AUTH HANDLER
----------------------------------------------------- */
onAuth(user => {
  if (user) {
    userEmail.textContent = user.email;
    showDashboard();
  } else {
    showLogin();
    userEmail.textContent = '';
  }
});
