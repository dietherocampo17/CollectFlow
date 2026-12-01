const stats = [
  { label: 'Total Accounts', value: '1,842', delta: '+12.4%', trend: 'up' },
  { label: 'Outstanding', value: '₱8.4M', delta: '+4.1%', trend: 'up' },
  { label: 'Overdue', value: '482', delta: '-3.2%', trend: 'down' },
  { label: 'Promises Kept', value: '74%', delta: '+8.7%', trend: 'up' }
];

const queue = [
  { account: 'ACC-2026-001245', client: 'ABC Finance', collector: 'Juan Dela Cruz', age: '74 days', priority: 'High', status: 'Active' },
  { account: 'ACC-2026-001867', client: 'City Lending', collector: 'Maria Santos', age: '46 days', priority: 'Medium', status: 'Follow-up' },
  { account: 'ACC-2026-002341', client: 'Prime Credit', collector: 'Liam Reyes', age: '18 days', priority: 'Low', status: 'Review' },
  { account: 'ACC-2026-003110', client: 'Metro Capital', collector: 'Nina Cruz', age: '91 days', priority: 'High', status: 'Escalated' }
];

const promises = [
  { name: 'ACC-2026-001245', amount: '₱18,000', date: 'Due Oct 10, 2026' },
  { name: 'ACC-2026-002341', amount: '₱9,500', date: 'Due Oct 12, 2026' },
  { name: 'ACC-2026-000892', amount: '₱22,400', date: 'Due Oct 16, 2026' }
];

const activities = [
  { title: 'Collector assigned new account', detail: 'Metro Capital portfolio — 12 accounts assigned this morning.' },
  { title: 'Promise to pay updated', detail: 'Client ABC Finance updated payment due date to Oct 10.' },
  { title: 'Escalation noted', detail: 'Priority queue exceeded threshold for 3 high-risk accounts.' },
  { title: 'AI summary generated', detail: 'Call notes auto-combined and saved to account history.' }
];

const statsGrid = document.getElementById('statsGrid');
statsGrid.innerHTML = stats.map((item) => `
  <div class="stat-card">
    <div class="meta">
      <span>${item.label}</span>
      <span class="trend ${item.trend}">${item.delta}</span>
    </div>
    <h3>${item.value}</h3>
    <small>vs previous cycle</small>
  </div>
`).join('');

const queueTable = document.getElementById('queueTable');
queueTable.innerHTML = queue.map((row) => `
  <tr>
    <td>${row.account}</td>
    <td>${row.client}</td>
    <td>${row.collector}</td>
    <td>${row.age}</td>
    <td><span class="priority ${row.priority.toLowerCase()}">${row.priority}</span></td>
    <td><span class="status-pill">${row.status}</span></td>
  </tr>
`).join('');

const promisesList = document.getElementById('promisesList');
promisesList.innerHTML = promises.map((item) => `
  <div class="promise-item">
    <div>
      <strong>${item.name}</strong>
      <small>${item.date}</small>
    </div>
    <strong>${item.amount}</strong>
  </div>
`).join('');

const activityList = document.getElementById('activityList');
activityList.innerHTML = activities.map((item) => `
  <li>
    <strong>${item.title}</strong>
    <span>${item.detail}</span>
  </li>
`).join('');
