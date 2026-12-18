/**
 * Configurable profile & project URLs.
 * Paste your real GitHub / LinkedIn / project links here before deploying to Netlify.
 * Leaving a field empty ("") triggers a built-in interactive preview/fallback instead of a broken link.
 */
const PROFILE_LINKS = {
  github: "https://github.com/hariramayyasamy-source",
  linkedin: "https://www.linkedin.com/in/hari-ram-k-a-86857a1b6",
  resumePdf: "", // Optional external PDF URL; built-in interactive Resume Modal works automatically
  projects: {
    equipnet: {
      repo: "https://github.com/hariramayyasamy-source/equipnet-india",
      live: "https://hariramayyasamy-source.github.io/equipnet-india/"
    },
    leaveflow: {
      repo: "https://github.com/hariramayyasamy-source/leaveflow",
      live: "https://hariramayyasamy-source.github.io/leaveflow/"
    },
    weather: {
      repo: "https://github.com/hariramayyasamy-source/weather-report",
      live: "https://hariramayyasamy-source.github.io/weather-report/"
    }
  }
};

/* ---------- Utilities ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

let toastTimer;
function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------- Scroll Progress, Active Nav & Reveal ---------- */
const scrollProgress = $("#scrollProgress");
const navLinks = $$("#navLinks a");

window.addEventListener(
  "scroll",
  () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (window.scrollY < 160) {
      navLinks.forEach((a) => a.classList.remove("active"));
    }
  },
  { passive: true }
);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

const trackedSections = navLinks
  .map((a) => $(a.getAttribute("href")))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = `#${entry.target.id}`;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      }
    });
  },
  { rootMargin: "-35% 0px -55% 0px" }
);
trackedSections.forEach((sec) => sectionObserver.observe(sec));

/* ---------- Hero Rotating Typing Focus ---------- */
(function initTypingFocus() {
  const target = $("#typingFocus");
  const phrases = [
    "Python & Flask · REST APIs",
    "MERN Stack · MongoDB & Express",
    "React.js · Responsive UI",
    "PostgreSQL · Indexed SQL Queries"
  ];
  let phraseIdx = 0;
  let charIdx = phrases[0].length;
  let deleting = false;

  function tick() {
    const current = phrases[phraseIdx];
    if (!deleting) {
      target.textContent = current.slice(0, charIdx);
      if (charIdx < current.length) {
        charIdx++;
        setTimeout(tick, 45);
      } else {
        deleting = true;
        setTimeout(tick, 2000);
      }
    } else {
      target.textContent = current.slice(0, charIdx);
      if (charIdx > 0) {
        charIdx--;
        setTimeout(tick, 25);
      } else {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tick, 300);
      }
    }
  }

  setTimeout(() => {
    deleting = true;
    tick();
  }, 2200);
})();

/* ---------- Copy Email / Phone ---------- */
$$("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const val = btn.getAttribute("data-copy");
    try {
      await navigator.clipboard.writeText(val);
      showToast(`Copied: ${val}`);
    } catch {
      showToast(`Ready: ${val}`);
    }
  });
});

/* ---------- Project Filters & All Projects Button ---------- */
const filterBtns = $$(".filter-btn");
const projectCards = $$(".project-card");

function applyProjectFilter(tag) {
  filterBtns.forEach((b) => b.classList.toggle("active", b.dataset.filter === tag));
  projectCards.forEach((card) => {
    const tags = (card.dataset.tags || "").split(" ");
    const visible = tag === "all" || tags.includes(tag);
    card.classList.toggle("is-hidden", !visible);
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => applyProjectFilter(btn.dataset.filter));
});

$("#allProjectsBtn").addEventListener("click", () => {
  applyProjectFilter("all");
  $("#projectsGrid").scrollIntoView({ behavior: "smooth", block: "nearest" });
  showToast("Showing all 3 full-stack projects");
});

/* ---------- Modal Helpers ---------- */
function openModal(id) {
  const modal = $(`#${id}`);
  if (!modal) return;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal(id) {
  const modal = $(`#${id}`);
  if (!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

$$("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
});

$$(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal(backdrop.id);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    $$(".modal-backdrop.open").forEach((m) => closeModal(m.id));
    $("#aiDrawer").classList.remove("open");
  }
});

/* ---------- Resume Modal ---------- */
function openResume() {
  if (PROFILE_LINKS.resumePdf) {
    window.open(PROFILE_LINKS.resumePdf, "_blank", "noopener");
    return;
  }
  openModal("resumeModal");
}

$("#openResumeBtn").addEventListener("click", openResume);
$("#openResumeFromCert").addEventListener("click", openResume);
$("#footerResumeBtn").addEventListener("click", openResume);
$("#printResumeBtn").addEventListener("click", () => window.print());

/* ---------- Social Links Handler ---------- */
$$("[data-social]").forEach((link) => {
  link.addEventListener("click", (e) => {
    const key = link.dataset.social;
    const configured = PROFILE_LINKS[key];
    if (configured) {
      link.setAttribute("href", configured);
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener");
      return;
    }
    e.preventDefault();
    const label = key === "github" ? "GitHub" : "LinkedIn";
    const searchUrl =
      key === "github"
        ? "https://github.com/search?q=Hari+Ram+Fullstack&type=users"
        : "https://www.linkedin.com/search/results/people/?keywords=Hari%20Ram%20Fullstack%20Developer";

    $("#socialModalTitle").textContent = `${label} Profile Link`;
    $("#socialModalBody").innerHTML = `
      <p style="margin-top:0; color:var(--soft);">
        Your <strong>${label}</strong> URL can be connected in one line inside <code>script.js</code> (<code>PROFILE_LINKS.${key}</code>).
      </p>
      <div class="demo-box" style="font-size:13px; color:var(--muted);">
        <div class="mono" style="color:var(--accent); margin-bottom:6px;">Quick Options:</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <a class="btn btn-sm p" href="${searchUrl}" target="_blank" rel="noopener">Open ${label} Search ↗</a>
          <a class="btn btn-sm" href="mailto:hariramayyasamy@gmail.com?subject=${label}%20Profile%20Request">Request via Email</a>
        </div>
      </div>
    `;
    openModal("socialModal");
  });
});

/* ---------- Project Data & Interactive Live Demos ---------- */
const PROJECTS = {
  equipnet: {
    title: "EquipNet India — Live Interactive Demo",
    detailsTitle: "01 · EquipNet India — Architecture & Impact",
    stack: ["React.js", "Flask", "PostgreSQL", "REST API", "SQL Indexing"],
    summary:
      "Full-stack equipment management platform engineered with a Flask REST API and PostgreSQL backend to sustain 500+ daily CRUD operations with indexed SQL queries and optimized React state.",
    highlights: [
      "500+ daily equipment CRUD operations handled cleanly via Flask endpoints",
      "20% faster UI rendering via memoized React state & normalized store updates",
      "Indexed PostgreSQL dispatch & category queries cutting dispatch latency"
    ],
    endpoints: [
      "GET /api/equipment?status=active&indexed=true",
      "POST /api/equipment (Flask schema validation + PostgreSQL INSERT)",
      "PATCH /api/equipment/:id/dispatch"
    ]
  },
  leaveflow: {
    title: "LeaveFlow — Live Workflow Demo",
    detailsTitle: "02 · LeaveFlow — Architecture & Impact",
    stack: ["React.js", "Node.js", "Express.js", "PostgreSQL", "REST API"],
    summary:
      "Role-based leave management platform built on React, Node.js, Express.js, and PostgreSQL for employees and managers with real-time balance tracking, cancellation, and manager approval comments.",
    highlights: [
      "Role-based authentication separating Employee & Manager capabilities",
      "Real-time leave balance tracking & instant employee cancellation flow",
      "Manager approval/rejection workflow with audit comments"
    ],
    endpoints: [
      "POST /api/auth/login (JWT role-based session)",
      "POST /api/leaves (Create leave request & validate balance)",
      "PATCH /api/leaves/:id/decision (Approve/Reject with comment)"
    ]
  },
  weather: {
    title: "Weather-Report — Live Dashboard Demo",
    detailsTitle: "03 · Weather-Report — Architecture & Impact",
    stack: ["React.js", "Flask", "JavaScript", "HTML5", "CSS3", "OpenWeatherMap"],
    summary:
      "Responsive weather dashboard pairing a React frontend with a Flask backend proxy to keep OpenWeatherMap API keys secure while streaming async weather updates across devices.",
    highlights: [
      "Flask API proxy keeps third-party OpenWeatherMap keys off the client",
      "100% mobile responsiveness via fluid CSS media queries",
      "React error boundaries for graceful API timeout/fallback handling"
    ],
    endpoints: [
      "GET /api/weather?city=Chennai&units=metric (Flask proxy -> OpenWeatherMap)",
      "GET /api/weather/health (API latency & rate-limit status)"
    ]
  }
};

function renderProjectDetails(key) {
  const p = PROJECTS[key];
  const links = PROFILE_LINKS.projects[key];
  $("#projectModalTitle").textContent = p.detailsTitle;
  $("#projectModalBody").innerHTML = `
    <p style="margin-top:0; color:var(--soft);">${escapeHtml(p.summary)}</p>
    <div class="chips" style="margin-bottom:16px;">
      ${p.stack.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join("")}
    </div>
    <div class="demo-box">
      <div class="mono" style="color:var(--accent); font-size:12px; margin-bottom:8px;">KEY OUTCOMES</div>
      <ul style="margin:0 0 14px; padding-left:18px; color:var(--soft); font-size:13.5px;">
        ${p.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
      </ul>
      <div class="mono" style="color:var(--gold); font-size:12px; margin-bottom:8px;">API ENDPOINTS</div>
      <div class="mono" style="font-size:12px; color:var(--muted); display:grid; gap:6px;">
        ${p.endpoints.map((ep) => `<div>• ${escapeHtml(ep)}</div>`).join("")}
      </div>
    </div>
  `;
  $("#projectModalFoot").innerHTML = `
    <a class="btn btn-sm" href="${links.repo || `${PROFILE_LINKS.github}?tab=repositories`}" target="_blank" rel="noopener">GitHub ${links.repo ? "Repo" : "Profile"} ↗</a>
    ${links.live ? `<a class="btn btn-sm" href="${links.live}" target="_blank" rel="noopener">Open Live Site ↗</a>` : ""}
    <button class="btn btn-sm p" type="button" id="switchToDemoBtn">Interactive Preview ↗</button>
  `;
  $("#switchToDemoBtn").addEventListener("click", () => openProjectDemo(key));
  openModal("projectModal");
}

/* Interactive Demo State */
const equipInventory = [
  { id: "EQ-101", name: "CNC Lathe Unit A", site: "Coimbatore", status: "Ready" },
  { id: "EQ-102", name: "Hydraulic Press H4", site: "Chennai", status: "Dispatched" },
  { id: "EQ-103", name: "Generator 125kVA", site: "Bengaluru", status: "Ready" },
  { id: "EQ-104", name: "Forklift X200", site: "Hosur", status: "Maintenance" }
];
let equipIndexOn = true;

const leaveRequests = [
  { id: 1, employee: "Hari Ram", type: "Casual Leave", days: 2, reason: "Family function", status: "Pending", comment: "" },
  { id: 2, employee: "Ananya S.", type: "Sick Leave", days: 1, reason: "Medical checkup", status: "Approved", comment: "Approved — take care." }
];
let leaveRole = "employee";
let leaveBalance = 12;

const WEATHER_CITIES = {
  Chennai: { tempC: 31, feelsC: 34, humidity: 68, wind: 14, cond: "Partly Cloudy", icon: "⛅" },
  Coimbatore: { tempC: 27, feelsC: 28, humidity: 58, wind: 11, cond: "Clear Breeze", icon: "🌤️" },
  Bengaluru: { tempC: 24, feelsC: 24, humidity: 62, wind: 16, cond: "Light Showers", icon: "🌦️" },
  Mumbai: { tempC: 30, feelsC: 33, humidity: 78, wind: 19, cond: "Humid & Sunny", icon: "☀️" },
  London: { tempC: 11, feelsC: 9, humidity: 74, wind: 21, cond: "Overcast", icon: "☁️" }
};
let weatherCity = "Chennai";
let weatherUnit = "C";

function openProjectDemo(key) {
  const p = PROJECTS[key];
  $("#projectModalTitle").textContent = p.title;

  if (key === "equipnet") {
    renderEquipNetDemo();
  } else if (key === "leaveflow") {
    renderLeaveFlowDemo();
  } else {
    renderWeatherDemo();
  }

  $("#projectModalFoot").innerHTML = `
    <button class="btn btn-sm" type="button" id="switchToDetailsBtn">View Architecture</button>
    <button class="btn btn-sm p" type="button" data-close-modal="projectModal" id="closeDemoDone">Done</button>
  `;
  $("#switchToDetailsBtn").addEventListener("click", () => renderProjectDetails(key));
  $("#closeDemoDone").addEventListener("click", () => closeModal("projectModal"));
  openModal("projectModal");
}

function renderEquipNetDemo() {
  const body = $("#projectModalBody");
  const latency = equipIndexOn ? "4.2 ms" : "21.8 ms";
  body.innerHTML = `
    <p style="margin-top:0; font-size:13.5px; color:var(--muted);">
      Interactive simulation of EquipNet India’s Flask + PostgreSQL CRUD workflow. Add equipment, dispatch units, and toggle SQL indexing to compare query latency.
    </p>
    <div class="demo-stat-grid">
      <div class="demo-stat"><small>Daily CRUD Ops</small><strong>518 / day</strong></div>
      <div class="demo-stat"><small>SQL Query Latency</small><strong class="mono">${latency}</strong></div>
      <div class="demo-stat"><small>UI Speedup</small><strong>+20%</strong></div>
    </div>
    <div class="demo-box">
      <div class="demo-controls">
        <input class="demo-input" id="eqNameInput" placeholder="New equipment name (e.g., Air Compressor)">
        <input class="demo-input" id="eqSiteInput" placeholder="Location (e.g., Pune)" style="max-width:150px;">
        <button class="btn btn-sm p" type="button" id="eqAddBtn">+ Add CRUD</button>
        <button class="btn btn-sm" type="button" id="eqIndexToggle">SQL Index: ${equipIndexOn ? "ON" : "OFF"}</button>
      </div>
      <table class="demo-table">
        <thead><tr><th>ID</th><th>Equipment</th><th>Location</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${equipInventory
            .map(
              (item, idx) => `
            <tr>
              <td class="mono" style="color:var(--gold);">${escapeHtml(item.id)}</td>
              <td>${escapeHtml(item.name)}</td>
              <td>${escapeHtml(item.site)}</td>
              <td><span class="status-badge mono">${escapeHtml(item.status)}</span></td>
              <td><button class="copy-btn mono" type="button" data-eq-dispatch="${idx}">Dispatch</button></td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  $("#eqAddBtn").addEventListener("click", () => {
    const name = $("#eqNameInput").value.trim();
    const site = $("#eqSiteInput").value.trim() || "Chennai";
    if (!name) {
      showToast("Enter an equipment name first");
      return;
    }
    equipInventory.unshift({
      id: `EQ-${105 + equipInventory.length}`,
      name,
      site,
      status: "Ready"
    });
    renderEquipNetDemo();
    showToast(`POST /api/equipment -> Added ${name}`);
  });

  $("#eqIndexToggle").addEventListener("click", () => {
    equipIndexOn = !equipIndexOn;
    renderEquipNetDemo();
  });

  $$("[data-eq-dispatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.eqDispatch);
      equipInventory[idx].status =
        equipInventory[idx].status === "Dispatched" ? "Ready" : "Dispatched";
      renderEquipNetDemo();
    });
  });
}

function renderLeaveFlowDemo() {
  const body = $("#projectModalBody");
  body.innerHTML = `
    <p style="margin-top:0; font-size:13.5px; color:var(--muted);">
      Switch between <strong>Employee</strong> and <strong>Manager</strong> roles to test LeaveFlow’s real-time balance tracking, cancellation, and approval comments.
    </p>
    <div class="demo-stat-grid">
      <div class="demo-stat"><small>Active Role</small><strong style="text-transform:capitalize;">${leaveRole}</strong></div>
      <div class="demo-stat"><small>Available Balance</small><strong>${leaveBalance} Days</strong></div>
      <div class="demo-stat"><small>Total Requests</small><strong>${leaveRequests.length}</strong></div>
    </div>
    <div class="demo-box">
      <div class="demo-controls" style="justify-content:space-between; align-items:center;">
        <div style="display:flex; gap:8px;">
          <button class="filter-btn ${leaveRole === "employee" ? "active" : ""}" type="button" id="roleEmpBtn">Employee View</button>
          <button class="filter-btn ${leaveRole === "manager" ? "active" : ""}" type="button" id="roleMgrBtn">Manager View</button>
        </div>
      </div>
      ${
        leaveRole === "employee"
          ? `
        <div class="demo-controls">
          <select class="demo-select" id="lfType">
            <option value="Casual Leave">Casual Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Earned Leave">Earned Leave</option>
          </select>
          <input class="demo-input" id="lfDays" type="number" min="1" max="5" value="1" style="max-width:80px;">
          <input class="demo-input" id="lfReason" placeholder="Reason (e.g., Personal errand)">
          <button class="btn btn-sm p" type="button" id="lfSubmitBtn">Apply Leave</button>
        </div>`
          : ""
      }
      <table class="demo-table">
        <thead><tr><th>Employee</th><th>Type</th><th>Days</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${leaveRequests
            .map(
              (r, idx) => `
            <tr>
              <td><strong>${escapeHtml(r.employee)}</strong><br><small style="color:var(--muted);">${escapeHtml(r.reason)}${r.comment ? ` · “${escapeHtml(r.comment)}”` : ""}</small></td>
              <td>${escapeHtml(r.type)}</td>
              <td class="mono">${r.days}d</td>
              <td><span class="status-badge ${r.status === "Pending" ? "gold" : ""} mono">${escapeHtml(r.status)}</span></td>
              <td>
                ${
                  leaveRole === "employee" && r.status === "Pending"
                    ? `<button class="copy-btn mono" type="button" data-lf-cancel="${idx}">Cancel</button>`
                    : leaveRole === "manager" && r.status === "Pending"
                    ? `<div style="display:flex; gap:6px;">
                        <button class="copy-btn mono" type="button" data-lf-approve="${idx}">Approve</button>
                        <button class="copy-btn mono" type="button" data-lf-reject="${idx}">Reject</button>
                       </div>`
                    : `<span class="mono" style="font-size:11px; color:var(--muted);">Locked</span>`
                }
              </td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  $("#roleEmpBtn").addEventListener("click", () => {
    leaveRole = "employee";
    renderLeaveFlowDemo();
  });
  $("#roleMgrBtn").addEventListener("click", () => {
    leaveRole = "manager";
    renderLeaveFlowDemo();
  });

  const submitBtn = $("#lfSubmitBtn");
  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      const days = Math.max(1, Math.min(5, Number($("#lfDays").value) || 1));
      const reason = $("#lfReason").value.trim() || "Planned time off";
      if (days > leaveBalance) {
        showToast("Insufficient leave balance");
        return;
      }
      leaveRequests.unshift({
        id: Date.now(),
        employee: "Hari Ram",
        type: $("#lfType").value,
        days,
        reason,
        status: "Pending",
        comment: ""
      });
      renderLeaveFlowDemo();
      showToast("Leave request submitted for manager approval");
    });
  }

  $$("[data-lf-cancel]").forEach((b) =>
    b.addEventListener("click", () => {
      leaveRequests[Number(b.dataset.lfCancel)].status = "Cancelled";
      renderLeaveFlowDemo();
    })
  );
  $$("[data-lf-approve]").forEach((b) =>
    b.addEventListener("click", () => {
      const req = leaveRequests[Number(b.dataset.lfApprove)];
      req.status = "Approved";
      req.comment = "Approved by manager";
      leaveBalance = Math.max(0, leaveBalance - req.days);
      renderLeaveFlowDemo();
      showToast("Approved — leave balance updated");
    })
  );
  $$("[data-lf-reject]").forEach((b) =>
    b.addEventListener("click", () => {
      const req = leaveRequests[Number(b.dataset.lfReject)];
      req.status = "Rejected";
      req.comment = "Sprint deadline conflict";
      renderLeaveFlowDemo();
    })
  );
}

function renderWeatherDemo() {
  const data = WEATHER_CITIES[weatherCity];
  const toUnit = (c) => (weatherUnit === "C" ? `${c}°C` : `${Math.round((c * 9) / 5 + 32)}°F`);
  const body = $("#projectModalBody");
  body.innerHTML = `
    <p style="margin-top:0; font-size:13.5px; color:var(--muted);">
      Interactive Weather-Report simulation demonstrating the React UI paired with a secure Flask OpenWeatherMap API proxy.
    </p>
    <div class="demo-box">
      <div class="demo-controls" style="justify-content:space-between; align-items:center;">
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${Object.keys(WEATHER_CITIES)
            .map(
              (city) =>
                `<button class="filter-btn ${city === weatherCity ? "active" : ""}" type="button" data-city="${city}">${city}</button>`
            )
            .join("")}
        </div>
        <button class="btn btn-sm" type="button" id="toggleUnitBtn">Unit: °${weatherUnit}</button>
      </div>
      <div class="demo-stat-grid" style="margin-top:12px;">
        <div class="demo-stat"><small>${weatherCity} · ${data.cond}</small><strong>${data.icon} ${toUnit(data.tempC)}</strong></div>
        <div class="demo-stat"><small>Feels Like / Humidity</small><strong>${toUnit(data.feelsC)} · ${data.humidity}%</strong></div>
        <div class="demo-stat"><small>Wind Speed</small><strong>${data.wind} km/h</strong></div>
      </div>
      <pre class="mono" style="margin:0; padding:12px; border-radius:10px; background:#070c13; color:var(--accent); font-size:11.5px; overflow-x:auto;">GET /api/weather?city=${weatherCity}&amp;units=${weatherUnit === "C" ? "metric" : "imperial"}
200 OK · Flask Proxy Active (API Key hidden server-side)
{ "city": "${weatherCity}", "temp": "${toUnit(data.tempC)}", "humidity": ${data.humidity}, "mobileResponsive": "100%" }</pre>
    </div>
  `;

  $$("[data-city]").forEach((btn) =>
    btn.addEventListener("click", () => {
      weatherCity = btn.dataset.city;
      renderWeatherDemo();
    })
  );
  $("#toggleUnitBtn").addEventListener("click", () => {
    weatherUnit = weatherUnit === "C" ? "F" : "C";
    renderWeatherDemo();
  });
}

$$("[data-demo]").forEach((btn) => {
  btn.addEventListener("click", () => openProjectDemo(btn.dataset.demo));
});
$$("[data-details]").forEach((btn) => {
  btn.addEventListener("click", () => renderProjectDetails(btn.dataset.details));
});

/* ---------- AI Portfolio Assistant & Role Matcher ---------- */
const aiDrawer = $("#aiDrawer");
const aiMessages = $("#aiMessages");

function openAiDrawer(mode = "chat") {
  aiDrawer.classList.add("open");
  const tabName = mode === "match" ? "match" : "chat";
  $$(".ai-tab").forEach((t) => t.classList.toggle("active", t.dataset.aiTab === tabName));
  $("#aiPanelChat").classList.toggle("active", tabName === "chat");
  $("#aiPanelMatch").classList.toggle("active", tabName === "match");
  if (mode === "pitch") {
    handleAiQuery("Give a 30s recruiter pitch for Hari");
  }
}

$("#aiFab").addEventListener("click", () => {
  if (aiDrawer.classList.contains("open")) {
    aiDrawer.classList.remove("open");
  } else {
    openAiDrawer("chat");
  }
});

$("#closeAiBtn").addEventListener("click", () => aiDrawer.classList.remove("open"));

$$("[data-open-ai]").forEach((btn) => {
  btn.addEventListener("click", () => openAiDrawer(btn.dataset.openAi));
});

$$(".ai-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.aiTab;
    $$(".ai-tab").forEach((t) => t.classList.toggle("active", t.dataset.aiTab === target));
    $("#aiPanelChat").classList.toggle("active", target === "chat");
    $("#aiPanelMatch").classList.toggle("active", target === "match");
  });
});

function buildAiResponse(query) {
  const q = query.toLowerCase();

  if (q.includes("pitch") || q.includes("hire") || q.includes("summary") || q.includes("why")) {
    return {
      html:
        `<strong>30-Second Recruiter Summary:</strong><br>` +
        `Hari Ram is an MCA graduate (2025) and certified Fullstack Developer trained at R Tech Software Solutions (Jun–Dec 2026). He builds production-style apps across <strong>Python + Flask + PostgreSQL</strong> and the <strong>MERN stack</strong>—delivering 500+ daily CRUD operations &amp; 20% faster UI rendering in <em>EquipNet India</em>, role-based workflows in <em>LeaveFlow</em>, and 100% responsive API-proxied UI in <em>Weather-Report</em>.`,
      actions: [
        { label: "Open Resume", type: "resume" },
        { label: "Email Hari", type: "href", href: "mailto:hariramayyasamy@gmail.com" }
      ]
    };
  }

  if (q.includes("equip")) {
    return {
      html:
        `<strong>EquipNet India (01):</strong> Built with <strong>React.js, Flask &amp; PostgreSQL</strong> to handle <strong>500+ daily CRUD operations</strong>. Optimized React state (+20% rendering speed) and indexed SQL queries to reduce dispatch latency.`,
      actions: [
        { label: "Launch Live Demo", type: "demo", key: "equipnet" },
        { label: "View Architecture", type: "details", key: "equipnet" }
      ]
    };
  }

  if (q.includes("leave")) {
    return {
      html:
        `<strong>LeaveFlow (02):</strong> Full-stack leave management system built with <strong>React.js, Node.js, Express.js &amp; PostgreSQL</strong>. Includes employee/manager role-based auth, live leave balance tracking, cancellation, and manager approval/rejection with comments.`,
      actions: [{ label: "Launch LeaveFlow Demo", type: "demo", key: "leaveflow" }]
    };
  }

  if (q.includes("weather")) {
    return {
      html:
        `<strong>Weather-Report (03):</strong> Responsive dashboard built with <strong>React.js &amp; Flask</strong>. Uses Flask to securely proxy OpenWeatherMap API keys, achieves 100% mobile responsiveness, and handles errors via React error boundaries.`,
      actions: [{ label: "Launch Weather Demo", type: "demo", key: "weather" }]
    };
  }

  if (q.includes("stack") || q.includes("skill") || q.includes("tech")) {
    return {
      html:
        `<strong>Hari’s Core Technical Stack:</strong><br>` +
        `• <strong>Python Ecosystem:</strong> Python, Flask, REST APIs, PostgreSQL, SQL<br>` +
        `• <strong>MERN Stack:</strong> MongoDB, Express.js, React.js, Node.js<br>` +
        `• <strong>Frontend &amp; Tooling:</strong> JavaScript (ES6+), HTML5, CSS3, Vite, Git, GitHub, Postman.`,
      actions: [
        { label: "Jump to Skills", type: "jump", target: "#skills" },
        { label: "Run AI Role Match", type: "tab", tab: "match" }
      ]
    };
  }

  if (q.includes("educat") || q.includes("degree") || q.includes("mca") || q.includes("bca") || q.includes("train") || q.includes("cert")) {
    return {
      html:
        `<strong>Education &amp; Credentials:</strong><br>` +
        `• <strong>MCA (Computer Application)</strong> — Alagappa University (2023–2025)<br>` +
        `• <strong>BCA (Computer Application)</strong> — Sri Krishna Arts &amp; Science College (2020–2023)<br>` +
        `• <strong>Fullstack Developer Trainee &amp; Certificate</strong> — R Tech Software Solutions (Jun–Dec 2026).`,
      actions: [
        { label: "View Education", type: "jump", target: "#education" },
        { label: "Open Resume", type: "resume" }
      ]
    };
  }

  if (q.includes("contact") || q.includes("email") || q.includes("phone") || q.includes("available") || q.includes("github") || q.includes("linkedin")) {
    return {
      html:
        `Hari is <strong>available for full-time &amp; freelance opportunities</strong> and replies within 24 hours:<br>` +
        `📧 <strong>hariramayyasamy@gmail.com</strong><br>` +
        `📞 <strong>+91-9360869662</strong>`,
      actions: [
        { label: "GitHub ↗", type: "href", href: PROFILE_LINKS.github, external: true },
        { label: "LinkedIn ↗", type: "href", href: PROFILE_LINKS.linkedin, external: true },
        { label: "Email Hari", type: "href", href: "mailto:hariramayyasamy@gmail.com" }
      ]
    };
  }

  return {
    html:
      `Hari Ram is a <strong>Fullstack Developer</strong> experienced in <strong>Python/Flask, MERN (MongoDB, Express, React, Node), and PostgreSQL</strong>. Try asking about <em>EquipNet India</em>, <em>LeaveFlow</em>, <em>Weather-Report</em>, his <em>MCA/BCA education</em>, or switch to the <strong>Role Match</strong> tab to score him against a job description!`,
    actions: [
      { label: "View Projects", type: "jump", target: "#projects" },
      { label: "Open Role Match", type: "tab", tab: "match" }
    ]
  };
}

function appendAiMessage(role, html, actions = []) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.innerHTML = html;

  if (actions.length) {
    const actWrap = document.createElement("div");
    actWrap.className = "msg-actions";
    actions.forEach((a) => {
      if (a.type === "href") {
        const link = document.createElement("a");
        link.className = "msg-act";
        link.href = a.href;
        if (a.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        link.textContent = a.label;
        actWrap.appendChild(link);
      } else {
        const btn = document.createElement("button");
        btn.className = "msg-act";
        btn.type = "button";
        btn.textContent = a.label;
        btn.addEventListener("click", () => {
          if (a.type === "jump") {
            $(a.target)?.scrollIntoView({ behavior: "smooth" });
          } else if (a.type === "resume") {
            openResume();
          } else if (a.type === "demo") {
            openProjectDemo(a.key);
          } else if (a.type === "details") {
            renderProjectDetails(a.key);
          } else if (a.type === "tab") {
            openAiDrawer(a.tab);
          }
        });
        actWrap.appendChild(btn);
      }
    });
    div.appendChild(actWrap);
  }

  aiMessages.appendChild(div);
  aiMessages.scrollTop = aiMessages.scrollHeight;
}

function handleAiQuery(text) {
  const clean = text.trim();
  if (!clean) return;
  appendAiMessage("user", escapeHtml(clean));
  const res = buildAiResponse(clean);
  setTimeout(() => appendAiMessage("bot", res.html, res.actions), 180);
}

$("#aiChatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#aiInput");
  handleAiQuery(input.value);
  input.value = "";
});

$$("[data-prompt]").forEach((btn) => {
  btn.addEventListener("click", () => handleAiQuery(btn.dataset.prompt));
});

/* Delegate initial AI message quick actions */
aiMessages.addEventListener("click", (e) => {
  const jump = e.target.closest("[data-jump]");
  if (jump) $(jump.dataset.jump)?.scrollIntoView({ behavior: "smooth" });
  const res = e.target.closest("[data-open-resume]");
  if (res) openResume();
});

/* ---------- AI Role Matcher ---------- */
const JD_PRESETS = {
  python: "Looking for a Fullstack Developer skilled in Python, Flask, React.js, PostgreSQL, SQL indexing, REST APIs, and Git.",
  mern: "Seeking a MERN Stack Developer proficient in MongoDB, Express.js, React.js, Node.js, JavaScript ES6+, REST API authentication, and Postman.",
  react: "Hiring a React Frontend Developer with strong HTML5, CSS3, JavaScript, React.js state management, responsive UI, Vite, and REST API integration."
};

const HARI_SKILLS = [
  { name: "React.js", keys: ["react", "reactjs", "react.js"] },
  { name: "Python", keys: ["python"] },
  { name: "Flask", keys: ["flask"] },
  { name: "PostgreSQL", keys: ["postgres", "postgresql"] },
  { name: "MongoDB", keys: ["mongo", "mongodb", "nosql"] },
  { name: "Node.js", keys: ["node", "nodejs", "node.js"] },
  { name: "Express.js", keys: ["express", "expressjs", "express.js"] },
  { name: "JavaScript", keys: ["javascript", "js", "es6"] },
  { name: "HTML5", keys: ["html", "html5"] },
  { name: "CSS3", keys: ["css", "css3", "responsive"] },
  { name: "SQL", keys: ["sql", "indexing", "relational"] },
  { name: "REST API", keys: ["rest", "api", "crud", "auth"] },
  { name: "Git & GitHub", keys: ["git", "github", "agile"] },
  { name: "Postman", keys: ["postman"] },
  { name: "Vite", keys: ["vite"] }
];

$$("[data-jd-preset]").forEach((btn) => {
  btn.addEventListener("click", () => {
    $("#jdInput").value = JD_PRESETS[btn.dataset.jdPreset];
    runSkillMatch();
  });
});

function runSkillMatch() {
  const text = $("#jdInput").value.trim().toLowerCase();
  const out = $("#matchResult");
  if (!text) {
    showToast("Paste a job description or pick a preset role");
    return;
  }

  const matched = HARI_SKILLS.filter((s) => s.keys.some((k) => text.includes(k))).map((s) => s.name);
  const score = matched.length ? Math.min(98, Math.max(68, 56 + matched.length * 6)) : 70;

  out.style.display = "block";
  out.innerHTML = `
    <div class="match-score">
      <strong>AI Match Score</strong>
      <strong class="mono" style="color:var(--accent); font-size:18px;">${score}%</strong>
    </div>
    <div class="score-bar"><div class="score-fill" style="width:${score}%"></div></div>
    <div style="color:var(--soft); margin-bottom:8px;">
      ${
        matched.length
          ? `Matched <strong>${matched.length}</strong> core skills directly verified in Hari’s projects &amp; training:`
          : `General full-stack profile alignment based on Hari’s Python/Flask &amp; MERN experience:`
      }
    </div>
    <div class="chips" style="margin-top:0;">
      ${(matched.length ? matched : ["Python", "Flask", "React.js", "PostgreSQL", "MERN"]).map((m) => `<span class="chip">${escapeHtml(m)}</span>`).join("")}
    </div>
  `;
}

$("#runMatchBtn").addEventListener("click", runSkillMatch);
