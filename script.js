// ── DATA ──
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let chart = null;

// ── DOM ELEMENTS ──
const balanceEl = document.getElementById('balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const txnList = document.getElementById('txn-list');
const addBtn = document.getElementById('add-btn');
const themeBtn = document.getElementById('theme-toggle');

// ── THEME TOGGLE ──
themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeBtn.textContent = document.body.classList.contains('dark')
    ? 'Light Mode'
    : 'Dark Mode';
});

// ── ADD TRANSACTION ──
addBtn.addEventListener('click', () => {
  const desc = document.getElementById('desc').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);
  const category = document.getElementById('category').value;
  const type = document.getElementById('type').value;

  if (!desc || isNaN(amount) || amount <= 0) {
    alert('Please enter a valid description and amount!');
    return;
  }

  const txn = {
    id: Date.now(),
    desc,
    amount,
    category,
    type,
    date: new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  };

  transactions.unshift(txn);
  saveAndRender();
  clearForm();
});

// ── DELETE TRANSACTION ──
function deleteTxn(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveAndRender();
}

// ── SAVE TO LOCALSTORAGE ──
function saveAndRender() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
  render();
}

// ── CLEAR FORM ──
function clearForm() {
  document.getElementById('desc').value = '';
  document.getElementById('amount').value = '';
}

// ── RENDER ──
function render() {
  updateSummary();
  renderList();
  renderChart();
}

// ── SUMMARY CARDS ──
function updateSummary() {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expense;

  balanceEl.textContent = '₹' + balance.toLocaleString('en-IN');
  totalIncomeEl.textContent = '₹' + income.toLocaleString('en-IN');
  totalExpenseEl.textContent = '₹' + expense.toLocaleString('en-IN');
}

// ── TRANSACTION LIST ──
function renderList() {
  if (transactions.length === 0) {
    txnList.innerHTML = '<p class="empty-msg">No transactions yet. Add one!</p>';
    return;
  }

  txnList.innerHTML = transactions.map(t => `
    <div class="txn-item">
      <div class="txn-info">
        <strong>${t.desc}</strong>
        <span>${t.category} • ${t.date}</span>
      </div>
      <div class="txn-right">
        <span class="txn-amount ${t.type}">
          ${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString('en-IN')}
        </span>
        <button onclick="deleteTxn(${t.id})">✕</button>
      </div>
    </div>
  `).join('');
}

// ── PIE CHART ──
function renderChart() {
  const expenses = transactions.filter(t => t.type === 'expense');

  const categoryTotals = {};
  expenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  const colors = [
    '#4f46e5', '#10b981', '#ef4444',
    '#f59e0b', '#3b82f6', '#8b5cf6'
  ];

  if (chart) chart.destroy();

  if (labels.length === 0) {
    document.getElementById('myChart').style.display = 'none';
    return;
  }

  document.getElementById('myChart').style.display = 'block';

  chart = new Chart(document.getElementById('myChart'), {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { font: { size: 12 } }
        }
      }
    }
  });
}

// ── INIT ──
render();