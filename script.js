const form = document.querySelector("#transactionForm");
const list = document.querySelector("#transactionList");
const emptyState = document.querySelector("#emptyState");
const message = document.querySelector("#formMessage");
const filterType = document.querySelector("#filterType");
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

let transactions = JSON.parse(localStorage.getItem("pennytrack-transactions") || "[]");

const saveTransactions = () => localStorage.setItem("pennytrack-transactions", JSON.stringify(transactions));
const totals = () => transactions.reduce((result, item) => {
  result[item.type] += item.amount;
  return result;
}, { income: 0, expense: 0 });

function renderSummary() {
  const total = totals();
  document.querySelector("#totalIncome").textContent = currency.format(total.income);
  document.querySelector("#totalExpense").textContent = currency.format(total.expense);
  document.querySelector("#balance").textContent = currency.format(total.income - total.expense);
}

function renderTransactions() {
  const visible = transactions.filter(item => filterType.value === "all" || item.type === filterType.value);
  list.innerHTML = "";
  emptyState.hidden = visible.length > 0;
  visible.slice().reverse().forEach(item => {
    const li = document.createElement("li");
    li.className = "transaction-item";
    const info = document.createElement("div");
    info.className = "transaction-info";
    const title = document.createElement("strong");
    title.textContent = item.description;
    const detail = document.createElement("small");
    detail.textContent = `${item.category} • ${item.date}`;
    info.append(title, detail);
    const right = document.createElement("div");
    right.className = "transaction-right";
    const amount = document.createElement("span");
    amount.className = item.type === "income" ? "amount-income" : "amount-expense";
    amount.textContent = `${item.type === "income" ? "+" : "−"}${currency.format(item.amount)}`;
    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${item.description}`);
    remove.addEventListener("click", () => {
      transactions = transactions.filter(transaction => transaction.id !== item.id);
      saveTransactions(); render();
    });
    right.append(amount, remove);
    li.append(info, right);
    list.append(li);
  });
}

function render() { renderSummary(); renderTransactions(); }

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const description = data.get("description").trim();
  const amount = Number(data.get("amount"));
  const date = data.get("date");
  if (!description || !date || !Number.isFinite(amount) || amount <= 0) {
    message.textContent = "Enter a description, a valid date and an amount greater than zero.";
    return;
  }
  transactions.push({ id: crypto.randomUUID(), description, amount, type: data.get("type"), category: data.get("category"), date });
  saveTransactions(); form.reset(); document.querySelector("#date").valueAsDate = new Date();
  message.textContent = ""; render();
});
filterType.addEventListener("change", renderTransactions);
document.querySelector("#themeToggle").addEventListener("click", () => document.body.classList.toggle("dark"));
document.querySelector("#exportBtn").addEventListener("click", () => {
  const rows = [["Description","Amount","Type","Category","Date"], ...transactions.map(t => [t.description,t.amount,t.type,t.category,t.date])];
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"','""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a"); link.href = url; link.download = "pennytrack-transactions.csv"; link.click(); URL.revokeObjectURL(url);
});
document.querySelector("#date").valueAsDate = new Date();
render();
