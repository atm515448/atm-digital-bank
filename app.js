const $ = id => document.getElementById(id);

const DB_KEY = "atmDigitalBankDemo_v3";

let state = JSON.parse(localStorage.getItem(DB_KEY) ||
  '{"users":[],"current":null}');

let hideBalance = false;
let pendingAction = null;

function save() {
  localStorage.setItem(DB_KEY, JSON.stringify(state));
}

function current() {
  return state.users.find(u => u.id === state.current);
}

function money(value) {
  return "₦" + Number(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function toast(message) {
  const box = $("toast");
  box.textContent = message;
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 2500);
}

function showAuth() {
  $("authView").classList.remove("hidden");
  $("appView").classList.add("hidden");
}

function showApp() {
  if (!current()) {
    showAuth();
    return;
  }

  $("authView").classList.add("hidden");
  $("appView").classList.remove("hidden");
  render();
}

/* LOGIN AND REGISTRATION */

function switchAuth(register) {
  $("loginForm").classList.toggle("hidden", register);
  $("registerForm").classList.toggle("hidden", !register);

  $("showLogin").classList.toggle("active", !register);
  $("showRegister").classList.toggle("active", register);
}

$("showLogin").onclick = () => switchAuth(false);
$("showRegister").onclick = () => switchAuth(true);

$("registerForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("regName").value.trim();
  const phone = $("regPhone").value.trim();
  const email = $("regEmail").value.trim().toLowerCase();
  const password = $("regPassword").value;
  const pin = $("regPin").value;

  if (state.users.some(u => u.email === email || u.phone === phone)) {
    toast("This email or phone already has an account.");
    return;
  }

  const user = {
    id: String(Date.now()),
    name,
    phone,
    email,
    password,
    pin,
    account: String(Math.floor(1000000000 + Math.random() * 8999999999)),
    balance: 0,
    points: 0,
    transactions: [],
    savings: []
  };

  state.users.push(user);
  state.current = user.id;

  save();
  showApp();
  toast("Demo account created successfully.");
});

$("loginForm").addEventListener("submit", event => {
  event.preventDefault();

  const identity = $("loginIdentity").value.trim().toLowerCase();
  const password = $("loginPassword").value;

  const user = state.users.find(u =>
    (u.email === identity || u.phone === identity) &&
    u.password === password
  );

  if (!user) {
    toast("Incorrect login details.");
    return;
  }

  state.current = user.id;
  save();
  showApp();
});

/* DASHBOARD */

function render() {
  const user = current();
  if (!user) return;

  $("welcomeName").textContent = user.name.split(" ")[0];

  $("balanceText").textContent = hideBalance
    ? "₦ ••••••"
    : money(user.balance);

  $("toggleBalance").textContent = hideBalance ? "Show" : "Hide";

  $("accountNumber").textContent = user.account;
  $("profileName").textContent = user.name;
  $("profileEmail").textContent = user.email;
  $("profilePhone").textContent = user.phone;
  $("profileInitial").textContent = user.name[0].toUpperCase();
  $("profileBtn").textContent = user.name[0].toUpperCase();

  $("cardName").textContent = user.name.toUpperCase();
  $("cardLast4").textContent = user.account.slice(-4);

  $("pointsText").textContent = (user.points || 0) + " points";

  renderTransactions();
  renderSavings();
}

$("toggleBalance").onclick = () => {
  hideBalance = !hideBalance;
  render();
};

function openPage(id) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === id);
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === id);
  });

  if (id === "historyPage") renderTransactions();
}

document.addEventListener("click", event => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) openPage(pageButton.dataset.page);

  const actionButton = event.target.closest("[data-action]");
  if (actionButton) openAction(actionButton.dataset.action);
});

$("profileBtn").onclick = () => openPage("profilePage");

$("logoutBtn").onclick = () => {
  state.current = null;
  save();
  showAuth();
  switchAuth(false);
};

/* TRANSACTIONS */

function addTransaction(user, type, detail, amount, positive = false) {
  user.transactions.unshift({
    id: Date.now() + Math.random(),
    type,
    detail,
    amount: Number(amount),
    positive,
    date: new Date().toISOString()
  });

  user.points = (user.points || 0) + 1;

  save();
  render();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function transactionHTML(transaction) {
  return `
    <div class="transaction">
      <div class="tx-icon">↔</div>

      <div class="tx-info">
        <b>${escapeHTML(transaction.type)}</b>
        <small>
          ${escapeHTML(transaction.detail)}
          · ${new Date(transaction.date).toLocaleString()}
        </small>
      </div>

      <div class="amount ${transaction.positive ? "positive" : ""}">
        ${transaction.positive ? "+" : "−"}
        ${money(transaction.amount)}
      </div>
    </div>
  `;
}

function renderTransactions() {
  const user = current();
  if (!user) return;

  const transactions = user.transactions || [];

  $("recentList").innerHTML = transactions.length
    ? transactions.slice(0, 5).map(transactionHTML).join("")
    : "<p class='muted'>No transactions yet.</p>";

  $("allTransactions").innerHTML = transactions.length
    ? transactions.map(transactionHTML).join("")
    : "<p class='muted'>No transactions yet.</p>";
}

function renderSavings() {
  const user = current();
  if (!user) return;

  $("savingsList").innerHTML =
    "<h3>Your savings goals</h3>" +
    (user.savings.length
      ? user.savings.map(goal => `
          <div class="list-row">
            <span>
              ${escapeHTML(goal.name)}
              <small class="muted">
                <br>${money(goal.saved)} of ${money(goal.target)}
              </small>
            </span>
            <b>${Math.min(100, Math.round(goal.saved / goal.target * 100))}%</b>
          </div>
        `).join("")
      : "<p class='muted'>No savings goals yet.</p>");
}

/* CSV EXPORT */

$("exportCsv").onclick = () => {
  const user = current();

  const rows = [
    ["Type", "Details", "Amount", "Direction", "Date"],
    ...user.transactions.map(t => [
      t.type,
      t.detail,
      t.amount,
      t.positive ? "Credit" : "Debit",
      t.date
    ])
  ];

  const csv = rows.map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(",")
  ).join("\n");

  const file = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");

  link.href = URL.createObjectURL(file);
  link.download = "atm-transactions.csv";
  link.click();

  URL.revokeObjectURL(link.href);
};

/* SERVICE FORMS */

function field(label, id, placeholder, type = "text") {
  return `
    <label>${label}
      <input id="${id}" type="${type}"
        placeholder="${placeholder}" required>
    </label>
  `;
}

function openAction(action) {
  const user = current();

  const forms = {
    fund: [
      "Add demo money",
      field("Amount (₦)", "amount", "5000", "number") +
      field("Demo source", "source", "Test funding"),
      "Add money"
    ],

    transfer: [
      "Transfer money",
      field("Recipient account number", "recipient", "ATM account number") +
      field("Amount (₦)", "amount", "1000", "number") +
      field("Transaction PIN", "pin", "4-digit PIN", "password"),
      "Transfer"
    ],

    airtime: [
      "Buy airtime",
      field("Network", "network", "MTN, Airtel, Glo or 9mobile") +
      field("Phone number", "phone", "080...") +
      field("Amount (₦)", "amount", "500", "number") +
      field("Transaction PIN", "pin", "4-digit PIN", "password"),
      "Buy airtime"
    ],

    data: [
      "Buy data",
      field("Network", "network", "MTN, Airtel, Glo or 9mobile") +
      field("Phone number", "phone", "080...") +
      field("Data plan", "plan", "1GB") +
      field("Amount (₦)", "amount", "1000", "number") +
      field("Transaction PIN", "pin", "4-digit PIN", "password"),
      "Buy data"
    ],

    electricity: [
      "Electricity bill",
      field("Provider", "provider", "Distribution company") +
      field("Meter number", "meter", "Meter number") +
      field("Amount (₦)", "amount", "5000", "number") +
      field("Transaction PIN", "pin", "4-digit PIN", "password"),
      "Pay bill"
    ],

    tv: [
      "TV subscription",
      field("Provider", "provider", "DStv, GOtv or Startimes") +
      field("Smartcard number", "meter", "Smartcard number") +
      field("Amount (₦)", "amount", "5000", "number") +
      field("Transaction PIN", "pin", "4-digit PIN", "password"),
      "Pay bill"
    ],

    betting: [
      "Betting wallet simulation",
      field("Platform", "provider", "Platform name") +
      field("Customer ID", "meter", "Customer ID") +
      field("Amount (₦)", "amount", "1000", "number") +
      field("Transaction PIN", "pin", "4-digit PIN", "password"),
      "Simulate"
    ],

    savings: [
      "Create savings goal",
      field("Goal name", "goal", "New laptop") +
      field("Target amount (₦)", "target", "100000", "number"),
      "Create goal"
    ],

    "edit-profile": [
      "Edit profile",
      field("Full name", "name", user.name) +
      field("Phone number", "phone", user.phone),
      "Save profile"
    ],

    "change-pin": [
      "Change transaction PIN",
      field("Current PIN", "oldpin", "Current PIN", "password") +
      field("New 4-digit PIN", "newpin", "New PIN", "password"),
      "Change PIN"
    ],

    support: [
      "Help and support",
      field("Your message", "message", "Describe your issue"),
      "Send message"
    ],

    admin: [
      "Demo admin overview",
      `<p>This browser contains <b>${state.users.length}</b> demo account(s).</p>
       <p>Your wallet balance: <b>${money(user.balance)}</b></p>
       <p class="fine">This is a local demo, not a secure production admin system.</p>`,
      "Close"
    ],

    loan: [
      "Loan services",
      "<p>Loan services are not available in this educational demonstration.</p>",
      "Close"
    ]
  };

  if (!forms[action]) return;

  pendingAction = action;

  $("dialogTitle").textContent = forms[action][0];
  $("dialogBody").innerHTML = forms[action][1];
  $("dialogSubmit").textContent = forms[action][2];

  $("dialogSubmit").style.display =
    action === "admin" || action === "loan" ? "none" : "block";

  $("actionDialog").showModal();
}

/* HANDLE SERVICE SUBMISSIONS */

$("dialogSubmit").onclick = event => {
  event.preventDefault();

  const user = current();

  const value = id => $(id)?.value.trim();
  const amount = Number(value("amount"));

  function checkPin() {
    if (value("pin") !== user.pin) {
      toast("Incorrect transaction PIN.");
      return false;
    }
    return true;
  }

  switch (pendingAction) {

    case "fund":
      if (!(amount > 0)) {
        toast("Enter a valid amount.");
        return;
      }

      user.balance += amount;

      addTransaction(
        user,
        "Demo funding",
        value("source") || "Test funding",
        amount,
        true
      );

      toast("Demo money added.");
      break;

    case "transfer": {
      const recipient = state.users.find(
        u => u.account === value("recipient")
      );

      if (!recipient || recipient.id === user.id) {
        toast("Recipient demo account not found.");
        return;
      }

      if (!(amount > 0) || amount > user.balance) {
        toast("Check your amount and wallet balance.");
        return;
      }

      if (!checkPin()) return;

      user.balance -= amount;
      recipient.balance += amount;

      addTransaction(
        user,
        "Transfer sent",
        "To " + recipient.name,
        amount,
        false
      );

      addTransaction(
        recipient,
        "Transfer received",
        "From " + user.name,
        amount,
        true
      );

      toast("Demo transfer completed.");
      break;
    }

    case "airtime":
    case "data":
    case "electricity":
    case "tv":
    case "betting": {
      if (!(amount > 0) || amount > user.balance) {
        toast("Check your amount and wallet balance.");
        return;
      }

      if (!checkPin()) return;

      user.balance -= amount;

      const detail =
        value("phone") ||
        value("meter") ||
        value("provider") ||
        value("network") ||
        "Demo service";

      addTransaction(
        user,
        pendingAction.toUpperCase(),
        detail,
        amount,
        false
      );

      toast("Simulation recorded. No real service was purchased.");
      break;
    }

    case "savings": {
      const target = Number(value("target"));

      if (!value("goal") || !(target > 0)) {
        toast("Enter a goal and target amount.");
        return;
      }

      user.savings.push({
        name: value("goal"),
        target: target,
        saved: 0
      });

      save();
      render();
      toast("Savings goal created.");
      break;
    }

    case "edit-profile":
      if (!value("name") || !value("phone")) {
        toast("Complete all fields.");
        return;
      }

      user.name = value("name");
      user.phone = value("phone");

      save();
      render();
      toast("Profile updated.");
      break;

    case "change-pin":
      if (value("oldpin") !== user.pin) {
        toast("Current PIN is incorrect.");
        return;
      }

      if (!/^\d{4}$/.test(value("newpin"))) {
        toast("New PIN must contain exactly 4 digits.");
        return;
      }

      user.pin = value("newpin");

      save();
      toast("Demo PIN changed.");
      break;

    case "support":
      if (!value("message")) {
        toast("Write a message first.");
        return;
      }

      addTransaction(
        user,
        "Support request",
        value("message"),
        0,
        true
      );

      toast("Demo support request saved.");
      break;
  }

  $("actionDialog").close();
  render();
};

/* START APPLICATION */

if (state.current && current()) {
  showApp();
} else {
  showAuth();
    }
