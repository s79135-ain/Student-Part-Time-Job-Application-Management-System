// PartTime Hub - Employer Pages (Dashboard, Post/Edit Job, Review Applicants, Applicant Details)

const session = JSON.parse(localStorage.getItem("pth_session") || "null");
if (!session || session.role !== "employer") {
  window.location.href = "index.html#register";
}

let jobs = JSON.parse(localStorage.getItem("pth_jobs") || "[]");
let apps = JSON.parse(localStorage.getItem("pth_apps") || "[]");
let editJobId = null;
let currentAppId = null;

const pad = n => String(n).padStart(2, "0");
const badgeClass = s => {
  const v = (s || "").toLowerCase();
  if (v === "accepted") return "status-accepted";
  if (v === "rejected") return "status-rejected";
  if (v === "under review") return "status-under-review";
  return "status-submitted";
};

function myJobs() {
  return jobs.filter(j => (j.employerEmail || "").toLowerCase() === session.email.toLowerCase());
}

function myApps() {
  const ids = new Set(myJobs().map(j => j.id));
  return apps.filter(a => (a.employerEmail || "").toLowerCase() === session.email.toLowerCase() || ids.has(a.jobId));
}

function buildSamplePdfUrl(app) {
  const clean = t => String(t || "").replace(/[()\\]/g, "");
  const lines = [
    "PARTTIME HUB - STUDENT RESUME",
    "----------------------------------------",
    `Name: ${clean(app.applicantName)}`,
    `Student ID: ${clean(app.studentId)}`,
    `Email: ${clean(app.email)}`,
    `Phone: ${clean(app.phone)}`,
    "",
    `Applied For: ${clean(app.jobTitle)} (${clean(app.employer)})`,
    `Date Applied: ${clean(app.date)}`,
    `Preferred Shift: ${clean(app.availability)}`,
    `Status: ${clean(app.status)}`
  ];
  let content = "BT /F1 12 Tf 50 750 Td 18 TL ";
  lines.forEach((l, i) => { content += i === 0 ? `(${l}) Tj ` : `T* (${l}) Tj `; });
  content += "ET";
  const objs = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R >> >> /MediaBox [0 0 612 792] /Contents 5 0 R >> endobj\n",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    `5 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj\n`
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objs.forEach(o => { offsets.push(pdf.length); pdf += o; });
  const xrefPos = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i++) pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
}

function openApplicantPdf() {
  const empApps = myApps();
  const app = empApps.find(a => a.id === currentAppId) || empApps[0];
  if (!app) return;
  const url = buildSamplePdfUrl(app);
  document.getElementById("pdfModalTitle").textContent = `${app.applicantName} — ${app.resume}`;
  document.getElementById("pPdfFrame").src = url;
  document.getElementById("pPdfNewTab").href = url;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("pdfModal")).show();
}

function renderSidebar(activePage) {
  const links = [
    ["dashboard", "Dashboard", "dashboard.png"],
    ["post-job", "Post Job Vacancy", "post.png"],
    ["review", "Review Applicants", "user.png"]
  ];
  document.getElementById("sideLinks").innerHTML = links.map(([id, label, icon]) => {
    const act = activePage === id || (id === "review" && activePage === "applicant-review");
    const iconTag = `<img src="icons/${icon}" alt="" width="16" height="16" class="me-2">`;
    return `<a href="#" class="sidebar-link ${act ? "active" : ""}" onclick="go('${id}');return false;">${iconTag}${label}</a>`;
  }).join("");
  document.getElementById("pTopUser").textContent = `Employer: ${session.email}`;
}

function go(page) {
  document.querySelectorAll(".page-view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${page}`).classList.add("active");
  renderSidebar(page);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openPostJob(id) {
  editJobId = id;
  const j = id ? myJobs().find(x => x.id === id) : null;
  document.getElementById("pPostTitle").textContent = j ? "Edit Job Vacancy" : "Post Job Vacancy";
  document.getElementById("pPubBtn").textContent = j ? "Save Changes" : "Publish Vacancy";
  document.getElementById("pJTitle").value = j ? j.title : "";
  document.getElementById("pJCat").value = j ? j.category : "Food & Beverage";
  document.getElementById("pJLoc").value = j ? j.location : "Kuala Terengganu";
  document.getElementById("pJPay").value = j ? j.pay : "";
  document.getElementById("pJSched").value = j ? j.schedule : "Flexible Shifts";
  document.getElementById("pJDead").value = j ? j.deadline : "2027-02-28";
  document.getElementById("pJDesc").value = j ? j.description : "";
  go("post-job");
}

function delJob(id) {
  jobs = jobs.filter(j => j.id !== id);
  localStorage.setItem("pth_jobs", JSON.stringify(jobs));
  render();
}

function openReview(id) {
  currentAppId = id;
  document.getElementById("pRevAlert").classList.add("d-none");
  go("applicant-review");
}

function render() {
  const empJobs = myJobs();
  const empApps = myApps();

  // Dashboard
  document.getElementById("pEmpGreeting").textContent = `Hello, ${session.companyName || "Employer"}! Manage job vacancies and student applications.`;
  document.getElementById("pEmpJobs").textContent = pad(empJobs.length);
  document.getElementById("pEmpApps").textContent = pad(empApps.length);
  document.getElementById("pEmpPend").textContent = pad(empApps.filter(a => ["Submitted", "Under Review"].includes(a.status)).length);

  document.getElementById("pEmpVacancies").innerHTML = empJobs.length ? empJobs.map(j => {
    const c = empApps.filter(a => a.jobId === j.id).length;
    return `
      <div class="card card-hover">
        <div class="card-body py-2 px-3 d-flex justify-content-between align-items-center">
          <div><strong>${j.title}</strong> <span class="text-muted small">&bull; ${j.schedule} (${c} applicant(s))</span></div>
          <div class="d-flex gap-2">
            <button class="btn btn-outline-secondary btn-sm" onclick="openPostJob(${j.id})">Edit</button>
            <button class="btn btn-outline-danger btn-sm" onclick="delJob(${j.id})">Delete</button>
          </div>
        </div>
      </div>`;
  }).join("") : `<div class="card bg-light"><div class="card-body text-center py-4 text-muted small">No vacancies posted yet.</div></div>`;

  // Review Applicants Table
  const vf = document.getElementById("pVacFilter");
  const prev = vf.value;
  vf.innerHTML = `<option value="">All Vacancies</option>` + empJobs.map(j => `<option value="${j.title}">${j.title}</option>`).join("");
  vf.value = prev;

  const q = document.getElementById("pAppSearch").value.trim().toLowerCase();
  const filtered = empApps.filter(a =>
    (!vf.value || a.jobTitle === vf.value) &&
    (!q || a.applicantName.toLowerCase().includes(q) || a.jobTitle.toLowerCase().includes(q))
  );
  document.getElementById("pAppTableBody").innerHTML = filtered.length ? filtered.map(a => `
    <tr>
      <td>${a.applicantName}</td>
      <td>${a.jobTitle}</td>
      <td>${a.date}</td>
      <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
      <td><button class="btn btn-outline-secondary btn-sm" onclick="openReview(${a.id})">Review</button></td>
    </tr>`).join("") : `<tr><td colspan="5" class="text-center text-muted small py-4">No applicants found.</td></tr>`;

  // Applicant Details
  const app = empApps.find(a => a.id === currentAppId) || empApps[0];
  if (app) {
    document.getElementById("pRevName").textContent = app.applicantName;
    document.getElementById("pRevId").textContent = app.studentId;
    document.getElementById("pRevJob").textContent = app.jobTitle;
    document.getElementById("pRevDate").textContent = app.date;
    document.getElementById("pRevPhone").textContent = app.phone;
    document.getElementById("pRevEmail").textContent = app.email;
    document.getElementById("pRevAvail").textContent = app.availability;
    document.getElementById("pRevRes").textContent = app.resume;
    const b = document.getElementById("pRevBadge");
    b.textContent = app.status;
    b.className = `badge ${badgeClass(app.status)}`;
  }
}

document.getElementById("btnLogout").addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.removeItem("pth_session");
  window.location.href = "index.html";
});

document.getElementById("pPostForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newObj = {
    id: editJobId || Date.now(),
    title: document.getElementById("pJTitle").value.trim(),
    employer: session.companyName,
    employerEmail: session.email,
    category: document.getElementById("pJCat").value,
    location: document.getElementById("pJLoc").value,
    pay: document.getElementById("pJPay").value.trim(),
    type: "Part-time",
    schedule: document.getElementById("pJSched").value,
    deadline: document.getElementById("pJDead").value,
    description: document.getElementById("pJDesc").value.trim(),
    responsibilities: ["Assist daily operations"],
    requirements: ["Student applicants welcome"]
  };
  if (editJobId) {
    jobs = jobs.map(j => j.id === editJobId ? newObj : j);
  } else {
    jobs.unshift(newObj);
  }
  localStorage.setItem("pth_jobs", JSON.stringify(jobs));
  editJobId = null;
  go("dashboard");
});

document.getElementById("pVacFilter").addEventListener("change", render);
document.getElementById("pAppSearchForm").addEventListener("submit", (e) => { e.preventDefault(); render(); });

document.getElementById("pUpdStatusForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const dec = document.querySelector('input[name="pDec"]:checked');
  if (!dec) return;
  apps = apps.map(a => a.id === currentAppId ? { ...a, status: dec.value } : a);
  localStorage.setItem("pth_apps", JSON.stringify(apps));
  render();
  const al = document.getElementById("pRevAlert");
  al.textContent = `Application status updated to "${dec.value}".`;
  al.className = "alert alert-success";
});

const hash = window.location.hash.replace("#", "");
go(["dashboard", "post-job", "review", "applicant-review"].includes(hash) ? hash : "dashboard");
