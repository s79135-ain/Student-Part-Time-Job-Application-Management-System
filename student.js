// PartTime Hub - Student Pages (Dashboard, Job Application, My Applications, Profile)

const session = JSON.parse(localStorage.getItem("pth_session") || "null");
if (!session || session.role !== "student") {
  window.location.href = "index.html#register";
}

let jobs = JSON.parse(localStorage.getItem("pth_jobs") || "[]");
let apps = JSON.parse(localStorage.getItem("pth_apps") || "[]");
let accounts = JSON.parse(localStorage.getItem("pth_accounts") || "[]");
const selectedJobId = Number(localStorage.getItem("pth_selected_job")) || 1;

const pad = n => String(n).padStart(2, "0");
const badgeClass = s => {
  const v = (s || "").toLowerCase();
  if (v === "accepted") return "status-accepted";
  if (v === "rejected") return "status-rejected";
  if (v === "under review") return "status-under-review";
  return "status-submitted";
};

function renderSidebar(activePage) {
  const links = [
    ["dashboard", "Dashboard", "dashboard.png"],
    ["index.html#jobs", "Find Jobs", "search.png"],
    ["applications", "My Applications", "briefcase.png"],
    ["profile", "Profile", "user.png"]
  ];
  document.getElementById("sideLinks").innerHTML = links.map(([id, label, icon]) => {
    const iconTag = `<img src="icons/${icon}" alt="" width="16" height="16" class="me-2">`;
    if (id.includes(".html")) return `<a href="${id}" class="sidebar-link">${iconTag}${label}</a>`;
    return `<a href="#" class="sidebar-link ${activePage === id ? "active" : ""}" onclick="go('${id}');return false;">${iconTag}${label}</a>`;
  }).join("");
  document.getElementById("pTopUser").textContent = `Student: ${session.email}`;
}

function go(page) {
  document.querySelectorAll(".page-view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${page}`).classList.add("active");
  renderSidebar(page);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function render() {
  const myApps = apps.filter(a => a.email.toLowerCase() === session.email.toLowerCase());
  document.getElementById("pStGreeting").textContent = `Hello, ${session.fullName || "Student"}! Track your part-time job applications.`;
  document.getElementById("pStTotal").textContent = pad(myApps.length);
  document.getElementById("pStRev").textContent = pad(myApps.filter(a => a.status === "Under Review").length);
  document.getElementById("pStAcc").textContent = pad(myApps.filter(a => a.status === "Accepted").length);

  document.getElementById("pStRecent").innerHTML = myApps.length ? myApps.map(a => `
    <div class="card card-hover">
      <div class="card-body py-2 px-3 d-flex justify-content-between align-items-center">
        <strong>${a.jobTitle}</strong>
        <div class="d-flex align-items-center gap-2">
          <span class="badge ${badgeClass(a.status)}">${a.status}</span>
          <button class="btn btn-outline-secondary btn-sm" onclick="go('applications')">View Status</button>
        </div>
      </div>
    </div>`).join("") : `<div class="card bg-light"><div class="card-body text-center py-4 text-muted small">You haven't applied for any jobs yet.</div></div>`;

  // Apply Form Banner
  const job = jobs.find(j => j.id === selectedJobId) || jobs[0];
  if (job) {
    document.getElementById("pApplyBanner").innerHTML = `<strong>${job.title} &mdash; ${job.employer}</strong> &nbsp;|&nbsp; <span class="text-muted small">${job.location} &bull; ${job.schedule}</span>`;
  }
  document.getElementById("pAppName").value = session.fullName || "";
  document.getElementById("pAppId").value = session.studentId || "";
  document.getElementById("pAppEmail").value = session.email || "";
  document.getElementById("pAppPhone").value = session.phone || "";

  // Tracking Table
  document.getElementById("pTrackBody").innerHTML = myApps.length ? myApps.map(a => `
    <tr>
      <td>${a.jobTitle} &mdash; ${a.employer}</td>
      <td>${a.date}</td>
      <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
      <td><a href="index.html#job-details" onclick="localStorage.setItem('pth_selected_job', ${a.jobId})" class="btn btn-outline-secondary btn-sm">View Details</a></td>
    </tr>`).join("") : `<tr><td colspan="4" class="text-center text-muted small py-4">You haven't applied for any jobs yet.</td></tr>`;

  // Profile Form
  document.getElementById("pProfName").value = session.fullName || "";
  document.getElementById("pProfId").value = session.studentId || "";
  document.getElementById("pProfEmail").value = session.email || "";
  document.getElementById("pProfPhone").value = session.phone || "";
  document.getElementById("pProfSkills").value = session.skills || "";
}

document.getElementById("btnLogout").addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.removeItem("pth_session");
  window.location.href = "index.html";
});

document.getElementById("pApplyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const job = jobs.find(j => j.id === selectedJobId) || jobs[0];
  if (!job) return;
  const file = document.getElementById("pAppFile").files[0];
  apps.unshift({
    id: Date.now(), jobId: job.id,
    applicantName: document.getElementById("pAppName").value.trim(),
    studentId: document.getElementById("pAppId").value.trim(),
    email: session.email,
    phone: document.getElementById("pAppPhone").value.trim(),
    jobTitle: job.title, employer: job.employer, employerEmail: job.employerEmail,
    date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    availability: document.getElementById("pAppAvail").value,
    resume: file ? file.name : "Resume.pdf",
    status: "Submitted"
  });
  localStorage.setItem("pth_apps", JSON.stringify(apps));
  go("applications");
});

document.getElementById("pProfForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const oldEmail = session.email.toLowerCase();
  session.fullName = document.getElementById("pProfName").value.trim();
  session.studentId = document.getElementById("pProfId").value.trim();
  session.email = document.getElementById("pProfEmail").value.trim().toLowerCase();
  session.phone = document.getElementById("pProfPhone").value.trim();
  session.skills = document.getElementById("pProfSkills").value.trim();
  localStorage.setItem("pth_session", JSON.stringify(session));

  const idx = accounts.findIndex(a => a.email.toLowerCase() === oldEmail);
  if (idx !== -1) {
    accounts[idx] = { ...accounts[idx], ...session };
    localStorage.setItem("pth_accounts", JSON.stringify(accounts));
  }
  const al = document.getElementById("pProfAlert");
  al.textContent = "Profile changes saved.";
  al.className = "alert alert-success";
});

const hash = window.location.hash.replace("#", "");
go(["dashboard", "apply", "applications", "profile"].includes(hash) ? hash : "dashboard");
