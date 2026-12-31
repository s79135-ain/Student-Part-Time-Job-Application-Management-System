// PartTime Hub - Public Pages (Home, Job Listings, Job Details, Register/Login)

// Iklan berada di bawah syarikat demo masing-masing
const DEFAULT_JOBS = [
  {
    id: 1, title: "Cafe Crew", employer: "Campus Cafe", employerEmail: "hr@campuscafe.my", location: "Kuala Nerus",
    category: "Food & Beverage", type: "Part-time", schedule: "Evening Shift", pay: "RM8/hour", deadline: "2027-01-31",
    description: "Assist customers, prepare orders, and maintain a clean workspace.",
    responsibilities: ["Assist customers and prepare orders", "Maintain a clean workspace"],
    requirements: ["Student applicants welcome", "Good communication and teamwork", "Available for scheduled shifts"]
  },
  {
    id: 2, title: "Retail Assistant", employer: "City Retail", employerEmail: "hr@cityretail.my", location: "Kuala Terengganu",
    category: "Retail", type: "Part-time", schedule: "Morning Shift", pay: "RM9/hour", deadline: "2027-02-10",
    description: "Help shoppers locate products, manage checkout, and keep shelves organised.",
    responsibilities: ["Assist shoppers and arrange items", "Operate checkout counter"],
    requirements: ["Friendly and punctual", "Basic customer service skills"]
  },
  {
    id: 3, title: "Event Helper", employer: "Events Team", employerEmail: "hr@eventsteam.my", location: "Gong Badak",
    category: "Events", type: "Part-time", schedule: "Flexible Shifts", pay: "RM10/hour", deadline: "2027-02-20",
    description: "Support event setup, guest registration, and crowd guidance.",
    responsibilities: ["Set up event booths", "Guide guests during events"],
    requirements: ["Active and responsible", "Able to work in a team"]
  }
];

const DEFAULT_APPS = [
  { id: 101, jobId: 1, applicantName: "Student A", studentId: "S79135", email: "studenta@ocean.umt.edu.my", phone: "012-3456789", jobTitle: "Cafe Crew", employer: "Campus Cafe", employerEmail: "hr@campuscafe.my", date: "10 Jan 2027", availability: "Evening Shift", resume: "Resume.pdf", status: "Under Review" },
  { id: 102, jobId: 2, applicantName: "Student B", studentId: "S78547", email: "studentb@ocean.umt.edu.my", phone: "013-9876543", jobTitle: "Retail Assistant", employer: "City Retail", employerEmail: "hr@cityretail.my", date: "8 Jan 2027", availability: "Morning Shift", resume: "Resume.pdf", status: "Accepted" },
  { id: 103, jobId: 3, applicantName: "Student C", studentId: "S80663", email: "studentc@ocean.umt.edu.my", phone: "019-2233445", jobTitle: "Event Helper", employer: "Events Team", employerEmail: "hr@eventsteam.my", date: "5 Jan 2027", availability: "Flexible Shifts", resume: "Resume.pdf", status: "Submitted" }
];

const DEFAULT_ACCOUNTS = [
  // Pelajar
  { role: "student", email: "studenta@ocean.umt.edu.my", password: "123456", fullName: "Student A", studentId: "S79135", phone: "012-3456789", skills: "Communication, Teamwork" },
  { role: "student", email: "studentb@ocean.umt.edu.my", password: "123456", fullName: "Student B", studentId: "S78547", phone: "013-9876543", skills: "Customer Service" },
  { role: "student", email: "studentc@ocean.umt.edu.my", password: "123456", fullName: "Student C", studentId: "S80663", phone: "019-2233445", skills: "Event Management" },

  // Majikan
  { role: "employer", email: "hr@campuscafe.my", password: "123456", companyName: "Campus Cafe", phone: "09-6681234", address: "Kuala Nerus, Terengganu", ssm: "202401001234" },
  { role: "employer", email: "hr@cityretail.my", password: "123456", companyName: "City Retail", phone: "09-6223344", address: "Kuala Terengganu, Terengganu", ssm: "202401005678" },
  { role: "employer", email: "hr@eventsteam.my", password: "123456", companyName: "Events Team", phone: "09-6689900", address: "Gong Badak, Terengganu", ssm: "202401009012" }
];

function getData(key, fallback) {
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Initialize default data into localStorage
if (!localStorage.getItem("pth_jobs")) saveData("pth_jobs", DEFAULT_JOBS);
if (!localStorage.getItem("pth_apps")) saveData("pth_apps", DEFAULT_APPS);
if (!localStorage.getItem("pth_accounts")) saveData("pth_accounts", DEFAULT_ACCOUNTS);

let jobs = getData("pth_jobs", DEFAULT_JOBS);
let apps = getData("pth_apps", DEFAULT_APPS);
let accounts = getData("pth_accounts", DEFAULT_ACCOUNTS);
let session = getData("pth_session", null);
let currentJobId = Number(localStorage.getItem("pth_selected_job")) || 1;
let hasSearched = false;

function showAlert(id, text, type = "danger") {
  const el = document.getElementById(id);
  el.textContent = text;
  el.className = `alert alert-${type}`;
  el.classList.remove("d-none");
}

function renderSidebar(activePage) {
  let links = [];
  if (session && session.role === "student") {
    links = [
      ["student.html#dashboard", "Dashboard", "dashboard.png"],
      ["jobs", "Find Jobs", "search.png"],
      ["student.html#applications", "My Applications", "briefcase.png"],
      ["student.html#profile", "Profile", "user.png"]
    ];
  } else if (session && session.role === "employer") {
    links = [
      ["employer.html#dashboard", "Dashboard", "dashboard.png"],
      ["employer.html#post-job", "Post Job Vacancy", "post.png"],
      ["employer.html#review", "Review Applicants", "user.png"]
    ];
  } else {
    links = [
      ["home", "Home", "home.png"],
      ["jobs", "Find Jobs", "search.png"],
      ["about", "About", "about.png"]
    ];
  }

  document.getElementById("sideLinks").innerHTML = links.map(([target, label, icon]) => {
    const iconTag = `<img src="icons/${icon}" alt="" width="16" height="16" class="me-2">`;
    if (target.includes(".html")) return `<a href="${target}" class="sidebar-link">${iconTag}${label}</a>`;
    if (target === "about") return `<a href="#about" class="sidebar-link" onclick="goAbout();return false;">${iconTag}${label}</a>`;
    const act = activePage === target || (target === "jobs" && activePage === "job-details");
    return `<a href="#" class="sidebar-link ${act ? "active" : ""}" onclick="go('${target}');return false;">${iconTag}${label}</a>`;
  }).join("");

  document.getElementById("btnLogout").classList.toggle("d-none", !session);
  document.getElementById("pTopGuest").classList.toggle("d-none", Boolean(session));
  document.getElementById("pTopUser").classList.toggle("d-none", !session);
  if (session) {
    document.getElementById("pTopUser").textContent = `${session.role === "employer" ? "Employer" : "Student"}: ${session.email}`;
  }
}
function go(page) {
  document.getElementById("pGlobalAlert").classList.add("d-none");
  document.querySelectorAll(".page-view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${page}`).classList.add("active");
  renderSidebar(page);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goAbout() {
  go("home");
  setTimeout(() => document.getElementById("about").scrollIntoView({ behavior: "smooth" }), 50);
}

function openAuth(tab) {
  go("register");
  const btn = document.getElementById(tab === "login" ? "btnTabIn" : "btnTabUp");
  bootstrap.Tab.getOrCreateInstance(btn).show();
}

function openJob(id) {
  currentJobId = id;
  localStorage.setItem("pth_selected_job", id);
  go("job-details");
}

function render() {
  jobs = getData("pth_jobs", DEFAULT_JOBS);
  apps = getData("pth_apps", DEFAULT_APPS);

 // Featured Jobs (Home)
  document.getElementById("pFeatured").innerHTML = jobs.slice(0, 3).map(j => `
    <div class="col-md-4">
      <div class="card card-hover h-100">
        <div class="card-body d-flex flex-column">
          <h3 class="h6 fw-bold mb-1">${j.title}</h3>
          <p class="text-muted small mb-1">${j.employer}</p>
          <p class="text-muted small mb-1">
            <img src="icons/salary.png" alt="Pay" width="14" height="14" class="me-1">${j.pay}
          </p>
          <p class="text-muted small mb-3">
            <img src="icons/clock.png" alt="Hours" width="14" height="14" class="me-1">${j.schedule}
          </p>
          <button class="btn btn-outline-secondary btn-sm mt-auto align-self-start" onclick="openJob(${j.id})">View Details</button>
        </div>
      </div>
    </div>`).join("");

  // Job Listings
  const kw = document.getElementById("pFilterKw").value.trim().toLowerCase();
  const ts = [...document.querySelectorAll(".pft:checked")].map(x => x.value);
  const ls = [...document.querySelectorAll(".pfl:checked")].map(x => x.value);
  const cs = [...document.querySelectorAll(".pfc:checked")].map(x => x.value);

  if (!hasSearched && !kw && !ts.length && !ls.length && !cs.length) {
    document.getElementById("pJobsCount").textContent = "";
    document.getElementById("pJobList").innerHTML = `<div class="card bg-light"><div class="card-body text-muted small">Enter a keyword or select a filter to view available jobs.</div></div>`;
  } else {
    const fl = jobs.filter(j =>
      (!kw || j.title.toLowerCase().includes(kw) || j.employer.toLowerCase().includes(kw)) &&
      (!ts.length || ts.includes(j.type)) &&
      (!ls.length || ls.includes(j.location)) &&
      (!cs.length || cs.includes(j.category))
    );
    document.getElementById("pJobsCount").textContent = `${fl.length} job(s) found`;
    document.getElementById("pJobList").innerHTML = fl.length ? fl.map(j => `
      <div class="card card-hover">
        <div class="card-body d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <h3 class="h6 fw-bold mb-1">${j.title} &mdash; ${j.employer}</h3>
            <p class="text-muted small mb-0 d-flex flex-wrap gap-3">
              <span><img src="icons/location.png" alt="Location" width="14" height="14" class="me-1">${j.location}</span>
              <span><img src="icons/clock.png" alt="Hours" width="14" height="14" class="me-1">${j.schedule}</span>
              <span><img src="icons/salary.png" alt="Pay" width="14" height="14" class="me-1">${j.pay}</span>
            </p>
          </div>
          <button class="btn btn-outline-secondary btn-sm" onclick="openJob(${j.id})">View Details</button>
        </div>
      </div>`).join("") : `<div class="card"><div class="card-body text-muted small">No matching jobs found.</div></div>`;
  }

  // Job Details
  const job = jobs.find(j => j.id === currentJobId) || jobs[0];
  if (job) {
    document.getElementById("pDetTitle").textContent = `${job.title} — ${job.employer}`;
    document.getElementById("pDetMeta").textContent = `${job.location} • ${job.type} • ${job.schedule} • ${job.pay}`;
    document.getElementById("pDetDesc").textContent = job.description;
    document.getElementById("pDetResp").innerHTML = (job.responsibilities || []).map(r => `<li>${r}</li>`).join("");
    document.getElementById("pDetReq").innerHTML = (job.requirements || []).map(r => `<li>${r}</li>`).join("");
    document.getElementById("pSumEmp").textContent = job.employer;
    document.getElementById("pSumType").textContent = job.type;
    document.getElementById("pSumSched").textContent = job.schedule;
    document.getElementById("pSumPay").textContent = job.pay;
    document.getElementById("pSumLoc").textContent = job.location;

    const alreadyApplied = session && session.role === "student" &&
      apps.some(a => a.jobId === job.id && a.email.toLowerCase() === session.email.toLowerCase());
    const btn = document.getElementById("pApplyNow");
    btn.textContent = alreadyApplied ? "View Application" : "Apply Now";
    btn.className = alreadyApplied ? "btn btn-outline-success w-100" : "btn btn-pth w-100";
    document.getElementById("pAppliedNote").classList.toggle("d-none", !alreadyApplied);
  }
}

// Event Listeners
document.getElementById("btnLogout").addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.removeItem("pth_session");
  session = null;
  go("home");
});

document.getElementById("pHomeSearch").addEventListener("submit", (e) => {
  e.preventDefault();
  hasSearched = true;
  document.getElementById("pFilterKw").value = document.getElementById("pHomeKw").value;
  const loc = document.getElementById("pHomeLoc").value;
  document.querySelectorAll(".pfl").forEach(cb => cb.checked = Boolean(loc && cb.value === loc));
  go("jobs");
});

document.getElementById("pFilterForm").addEventListener("submit", (e) => { e.preventDefault(); hasSearched = true; render(); });
document.querySelectorAll(".pft, .pfl, .pfc").forEach(cb => cb.addEventListener("change", render));

document.getElementById("pApplyNow").addEventListener("click", () => {
  if (!session) return openAuth("login");
  if (session.role === "employer") return showAlert("pGlobalAlert", "Employers cannot apply for jobs.");
  localStorage.setItem("pth_selected_job", currentJobId);
  window.location.href = "student.html#apply";
});

// Toggle Student vs Employer Registration
document.querySelectorAll('input[name="pRegRole"]').forEach(rb => {
  rb.addEventListener("change", () => {
    const isEmp = rb.value === "employer" && rb.checked;
    document.getElementById("pSignUpStudent").classList.toggle("d-none", isEmp);
    document.getElementById("pSignUpEmployer").classList.toggle("d-none", !isEmp);
  });
});

// Student Sign Up
document.getElementById("pSignUpStudent").addEventListener("submit", (e) => {
  e.preventDefault();
  const em = document.getElementById("pRegEmail").value.trim().toLowerCase();
  const pass = document.getElementById("pRegPass").value;
  if (pass !== document.getElementById("pRegConf").value) return showAlert("pAuthAlert", "Passwords do not match.");
  if (accounts.some(a => a.email.toLowerCase() === em)) return showAlert("pAuthAlert", "Email already registered.");
  const acc = {
    role: "student", email: em, password: pass,
    fullName: document.getElementById("pRegName").value.trim(),
    studentId: document.getElementById("pRegStudentId").value.trim().toUpperCase(),
    phone: "", skills: ""
  };
  accounts.push(acc);
  saveData("pth_accounts", accounts);
  saveData("pth_session", acc);
  window.location.href = "student.html";
});

// Employer Sign Up
document.getElementById("pSignUpEmployer").addEventListener("submit", (e) => {
  e.preventDefault();
  const em = document.getElementById("pEmpEmail").value.trim().toLowerCase();
  const pass = document.getElementById("pEmpPass").value;
  if (pass !== document.getElementById("pEmpConf").value) return showAlert("pAuthAlert", "Passwords do not match.");
  if (accounts.some(a => a.email.toLowerCase() === em)) return showAlert("pAuthAlert", "Email already registered.");
  const acc = {
    role: "employer", email: em, password: pass,
    companyName: document.getElementById("pEmpName").value.trim(),
    phone: document.getElementById("pEmpPhone").value.trim(),
    address: document.getElementById("pEmpAddress").value.trim(),
    ssm: document.getElementById("pEmpSsm").value.trim()
  };
  accounts.push(acc);
  saveData("pth_accounts", accounts);
  saveData("pth_session", acc);
  window.location.href = "employer.html";
});

// Log In
document.getElementById("pLogInForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const em = document.getElementById("pLogEmail").value.trim().toLowerCase();
  const pass = document.getElementById("pLogPass").value;
  const acc = accounts.find(a => a.email.toLowerCase() === em && a.password === pass);
  if (!acc) return showAlert("pAuthAlert", "Invalid email or password.");
  saveData("pth_session", acc);
  window.location.href = acc.role === "student" ? "student.html" : "employer.html";
});

const initialHash = window.location.hash.replace("#", "");
go(["home", "jobs", "job-details", "register"].includes(initialHash) ? initialHash : "home");


// Forgot / Reset Password
document.getElementById("pForgotForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const em = document.getElementById("pForgotEmail").value.trim().toLowerCase();
  const newPass = document.getElementById("pForgotNewPass").value;
  const confPass = document.getElementById("pForgotConfPass").value;

  if (newPass !== confPass) {
    return showAlert("pForgotAlert", "Passwords do not match.", "danger");
  }

  const idx = accounts.findIndex(a => a.email.toLowerCase() === em);
  if (idx === -1) {
    return showAlert("pForgotAlert", "Email not found. Please register first.", "danger");
  }

  accounts[idx].password = newPass;
  saveData("pth_accounts", accounts);
  e.target.reset();

  // Tutup modal dan papar mesej berjaya di halaman Log In
  bootstrap.Modal.getInstance(document.getElementById("forgotModal")).hide();
  showAlert("pAuthAlert", "Password reset successful! You can now log in with your new password.", "success");
});
