// ===============================
// Auth functions
// ===============================

// login user
async function loginUser() {
  const usernameInput = document.getElementById("loginUsername");
  const passwordInput = document.getElementById("loginPassword");

  if (!usernameInput || !passwordInput) return;

  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();

  if (!username || !password) {
    alert("Please enter both username and password");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (data.error) {
      alert("Login failed");
      return;
    }

    localStorage.setItem("userId", data.id);
    localStorage.setItem("occupation", data.occupation);
    localStorage.setItem("name", data.name);

    if (data.occupation === "student") {
      goToDashboard();
    } else if (data.occupation === "instructor") {
      goToDashboard2();
    }
  } catch (err) {
    console.log(err);
    alert("Error during login");
  }
}

// register user
async function registerUser() {
  const nameInput = document.querySelector('.register input[placeholder="Name"]');
  const occupationInput = document.querySelector(".register select");
  const emailInput = document.querySelector('.register input[type="email"]');
  const usernameInputs = document.querySelectorAll('.register input[type="text"]');
  const passwordInput = document.querySelector('.register input[type="password"]');

  if (!nameInput || !occupationInput || !emailInput || usernameInputs.length < 2 || !passwordInput) {
    return;
  }

  const name = nameInput.value.trim();
  const occupation = occupationInput.value;
  const email = emailInput.value.trim();
  const username = usernameInputs[1].value.trim();
  const password = passwordInput.value.trim();

  if (!name || !occupation || !email || !username || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name, occupation, email, username, password })
    });

    const data = await res.text();

    if (data === "User created") {
      alert("Account created! Please log in.");
    } else {
      alert("Registration failed.");
    }
  } catch (err) {
    console.log(err);
    alert("Error during registration");
  }
}

// ===============================
// Navigation helpers
// ===============================

function goToDashboard() {
  window.location.href = "dashboard.html";
}

function goToDashboard2() {
  window.location.href = "dashboard_instructor.html";
}

// ===============================
// Login/register panel switch
// ===============================

const container = document.querySelector(".container");
const registerBtn = document.querySelector(".register-btn");
const lognBtn = document.querySelector(".login-btn");

if (registerBtn && lognBtn && container) {
  registerBtn.addEventListener("click", () => {
    container.classList.add("active");
  });

  lognBtn.addEventListener("click", () => {
    container.classList.remove("active");
  });
}

// ===============================
// Collapse / expand helper
// ===============================

function toggleCollapse(btn, targetId) {
  const id = targetId || "collapsible";
  const section = document.getElementById(id);

  if (!section) return;

  const isCollapsed = section.classList.contains("collapsed");

  if (isCollapsed) {
    section.style.transition = "max-height 0.9s ease, opacity 0.9s ease";
    section.classList.remove("collapsed");
    btn.innerHTML = "<i class='bx bx-minus'></i> Collapse";
  } else {
    section.style.transition = "max-height 0.3s ease, opacity 0.3s ease";
    section.classList.add("collapsed");
    btn.innerHTML = "<i class='bx bx-chevron-down'></i> Expand";
  }
}

// ===============================
// Instructor helpers
// ===============================

function toggleCourse(id) {
  const header = document.getElementById("header-" + id);
  const btn = document.getElementById("toggle-btn-" + id);
  const badge = document.getElementById("status-badge-" + id);

  if (!header || !btn || !badge) return;

  const isDisabled = header.classList.contains("disabled");

  if (isDisabled) {
    header.classList.remove("disabled");
    btn.className = "hdr-btn hdr-btn-danger";
    btn.innerHTML = "<i class='bx bx-power-off'></i> Disable";
    badge.innerHTML = "<i class='bx bx-check-circle'></i>Active";
    badge.classList.remove("badge-disabled");
  } else {
    header.classList.add("disabled");
    btn.className = "hdr-btn hdr-btn-success";
    btn.innerHTML = "<i class='bx bx-power-off'></i> Enable";
    badge.innerHTML = "<i class='bx bx-x-circle'></i>Disabled";
    badge.classList.add("badge-disabled");
  }
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("open");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("open");
}

document.querySelectorAll(".modal-overlay").forEach(overlay => {
  overlay.addEventListener("click", e => {
    if (e.target === overlay) {
      overlay.classList.remove("open");
    }
  });
});

function showToast(msg) {
  const t = document.getElementById("toast");
  const msgEl = document.getElementById("toast-msg");

  if (!t || !msgEl) return;

  msgEl.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2800);
}

function selectColor(el) {
  document.querySelectorAll(".color-swatch").forEach(s => s.classList.remove("selected"));
  if (el) el.classList.add("selected");
}

function updateWeightTotal() {
  const inputs = document.querySelectorAll("#collapsible-1 .weight-input");
  const el = document.getElementById("wt-total-1");
  const bar = document.getElementById("wt-bar-1");

  if (!el || !bar) return;

  let total = 0;
  inputs.forEach(i => {
    total += parseFloat(i.value) || 0;
  });

  const pct = Math.min(total, 100);
  bar.style.width = pct + "%";

  if (total === 100) {
    el.textContent = "100% ✓";
    el.className = "weight-total ok";
    bar.className = "wt-bar-fill";
  } else if (total > 100) {
    el.textContent = total + "% ✗ Over!";
    el.className = "weight-total over";
    bar.className = "wt-bar-fill over";
  } else {
    el.textContent = total + "% (needs " + (100 - total) + "% more)";
    el.className = "weight-total warn";
    bar.className = "wt-bar-fill warn";
  }
}