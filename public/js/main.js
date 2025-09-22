// FRONT-END (CLIENT) JAVASCRIPT HERE
async function ensureAuthAndGreet() {
  try {
    const meLog = await fetch("/api/me")
    if (!meLog.ok) {
      window.location.href = "/login"
      return null
    }
    const me = await meLog.json()
    const welcome = document.getElementById("welcome")
    if (welcome) {
      welcome.textContent = `Welcome, ${me.name}!`
    }
    return me
  } catch (err) {
    console.error("Error checking auth oh no!!!", err)
    window.location.href = "/login"
    return null
  }
}

const loginForm = document.getElementById("loginForm")
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault()
    const form = e.target
    const payload = { email: form.email.value, password: form.password.value }
    try {
      const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
      const data = await res.json().catch(() => ({}))
      if (data.created) {
        const check = document.getElementById("ok")
        if (check) {
          check.textContent = data.message || "The account has been created so you are now being signed in!"
          check.classList.remove("d-none")
        }
        setTimeout(() => { window.location.href = "/" }, 900)
      } else {
        window.location.href = "/"
      }
      } else {
        const err = await res.json().catch(() => ({}))
        const errMsg = document.getElementById("err")
        if (errMsg) {
          errMsg.textContent = err.error || "Invalid email or password!"
          errMsg.classList.remove("d-none")
          errMsg.style.display = "block"
        }
      }
    } catch (err) {
      console.error("Login request failed", err)
      const errMsg = document.getElementById("err")
      if (errMsg) {
        errMsg.textContent = "Oops! Something went wrong please try again"
        errMsg.classList.remove("d-none")
        errMsg.style.display = "block"
      }
    }
  })
}

async function getData() {
  const res = await fetch("/api/appdata")
  if (res.status === 401) { window.location.href = "/login"; return }
  const data = await res.json()
  const bucket = document.querySelector("#bucket-list")
  bucket.innerHTML = ""
  data.forEach(({ id, _id, goal, cost, date, complete, save, category, priority }) => {
    const dataId = (id ?? _id)
    const tr = document.createElement("tr")
    const safeGoal = (goal ?? "").replace(/"/g, "&quot;");
    tr.innerHTML = `
      <th scope="row">${safeGoal || "Goal"}</th>
      <td>${cost ?? ""}</td>
      <td>${Number.isFinite(date) ? date : ""}</td>
      <td>${Number.isFinite(complete) ? complete : ""}</td>
      <td>${Number.isFinite(save) ? Math.ceil(save) : ""}</td>
      <td>${category || "—"}</td>
      <td>${priority || "—"}</td>
      <td><button type="button" class="upd-btn btn btn-warning btn-sm" data-id="${dataId}" aria-label="Update goal: ${safeGoal}">Update</button></td>
      <td><button type="button" class="del-btn btn btn-danger btn-sm" data-id="${dataId}" aria-label="Delete goal: ${safeGoal}">Delete</button></td>
    `
    bucket.appendChild(tr)
  })
}

async function deleteG(id) {
  const res = await fetch("/delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  })
  if (res.status === 401) {
    window.location.href = "/login"
    return
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    alert(err.error || "Delete failed")
    return
  }
  await getData()
}

async function updateG(id) {
  const goalInput = prompt("Enter new goal (cancel to skip):");
  const costInput = prompt("Enter new cost (cancel to skip):");
  const dateInput = prompt("Enter new date (cancel to skip):");
  const categoryInput = prompt("New category (travel/fitness/education/experience/finance/other) - cancel to skip:")
  const priorityInput = prompt("New priority (low/medium/high) - cancel to skip:")

  const load = { id };
  if (goalInput !== null && goalInput.trim() !== "") {
    load.goal = goalInput.trim();
  }
  if (costInput !== null && costInput.trim() !== "") {
    const cost = Number(costInput);
    if (!isNaN(cost)) load.cost = cost;
  }
  if (dateInput !== null && dateInput.trim() !== "") {
    const date = Number(dateInput);
    if (!isNaN(date)) load.date = date;
  }
  if (categoryInput?.trim()) load.category = categoryInput.trim()
  if (priorityInput?.trim()) load.priority = priorityInput.trim()
  if (Object.keys(load).length === 1) {
    alert("You did not update anything!");
    return;
  }

  const res = await fetch("/update", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(load)
  });

  if (res.status === 401) {
    window.location.href = "/login"
    return
  }

  const data = await res.json();
  if (data.ok) {
    console.log("Updated successfully!!! YAY!!!", data.updated);
    await getData();
  } else {
    console.error("Update failed:", data.error);
    alert("Update failed: " + (data.error || "Unknown error"));
  }
}

const submit = async function( event ) {
  // stop form submission from trying to load
  // a new .html page for displaying results...
  // this was the original browser behavior and still
  // remains to this day
  event.preventDefault()
  
  const goalSub = document.querySelector("#goal")
  const costSub  = document.querySelector("#cost")
  const dateSub   = document.querySelector("#date")
  const categoryEl = document.getElementById("category")
  const prioEl = document.querySelector('input[name="priority"]:checked')

  const json = {
    goal: goalSub.value,
    cost: Number(costSub.value),
    date: Number(dateSub.value),
    category: categoryEl ? categoryEl.value : "",
    priority: prioEl ? prioEl.value : ""
  }

  const response = await fetch( "/submit", {
    method:"POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(json)
  })

  if (response.status === 401) {
    window.location.href = "/login"
    return
  }

  goalSub.value = ""
  costSub.value = ""
  dateSub.value = ""
  await getData()
}

window.addEventListener("load", async () => {
  const onMainPage = !!document.getElementById("welcome") || !!document.getElementById("bucket-list")
  const logoutBtn = document.getElementById("logoutBtn")
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        const res = await fetch("/logout", { method: "POST" })
        if (res.ok) {
          window.location.href = "/login"
        }
      } catch (err) {
        console.error("Logout failed", err)
      }
    })
  }
  if (onMainPage) {
    const me = await ensureAuthAndGreet()
    if (!me) return
    const goalForm = document.getElementById("goalForm")
    if (goalForm) goalForm.addEventListener("submit", submit)
    const bucket = document.querySelector("#bucket-list")
    if (bucket) {
      bucket.addEventListener("click", (e) => {
        const del = e.target.closest(".del-btn")
        if (del) return deleteG(del.dataset.id)
        const upd = e.target.closest(".upd-btn")
        if (upd) return updateG(upd.dataset.id)
      })
      await getData()
    }
  }
})