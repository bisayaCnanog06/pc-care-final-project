(() => {
  const DB_NAME = 'pc-care';
  const DB_VERSION = 2;
  const sections = {
    dashboard: { title: 'Dashboard', eyebrow: 'OPERATIONS', description: 'Monitor the full PC CARE workspace.' },
    computers: { title: 'Computer Inventory', eyebrow: 'ASSET MANAGEMENT', description: 'Manage laboratory computers and asset details.' },
    staff: { title: 'Staff Management', eyebrow: 'PEOPLE MANAGEMENT', description: 'Manage users who report or resolve repairs.' },
    maintenance: { title: 'Maintenance', eyebrow: 'PREVENTIVE CARE', description: 'Schedule and track planned maintenance.' },
    parts: { title: 'Parts Inventory', eyebrow: 'SPARE PARTS', description: 'Manage replacement parts and stock levels.' }
  };

  const seed = {
    computers: [
      { id: 14, name: 'LAB-A-014', model: 'Acer Veriton M4', laboratory: 'Laboratory A', status: 'Active' },
      { id: 6, name: 'LAB-B-006', model: 'Dell OptiPlex 3080', laboratory: 'Laboratory B', status: 'Active' },
      { id: 9, name: 'LAB-A-009', model: 'HP ProDesk 400 G6', laboratory: 'Laboratory A', status: 'Maintenance' },
      { id: 21, name: 'LAB-C-021', model: 'Lenovo ThinkCentre M720', laboratory: 'Laboratory C', status: 'Active' },
      { id: 12, name: 'LAB-B-012', model: 'Acer Veriton X5', laboratory: 'Laboratory B', status: 'Maintenance' }
    ],
    staff: [
      { id: 3, name: 'Jaymar Gonzaga', role: 'Lab Coordinator', status: 'Active' },
      { id: 5, name: 'Mark Dañez', role: 'Technician', status: 'Active' },
      { id: 7, name: 'Kurt Cobain', role: 'Technician', status: 'Active' }
    ],
    maintenance: [
      { id: 1, computer: 'LAB-A-014', task: 'Quarterly cleaning', date: '2026-11-28', status: 'Scheduled' },
      { id: 2, computer: 'LAB-B-012', task: 'Fan replacement', date: '2026-11-25', status: 'In progress' }
    ],
    parts: [
      { id: 1, name: 'DDR4 8GB RAM', category: 'Memory', quantity: 12, status: 'In stock' },
      { id: 2, name: 'SSD 256GB', category: 'Storage', quantity: 5, status: 'Low stock' },
      { id: 3, name: 'Power supply 500W', category: 'Power', quantity: 3, status: 'Low stock' }
    ]
  };

  const fieldDefinitions = {
    computers: [
      ['name', 'Asset tag', 'text', true], ['model', 'Computer model', 'text', true],
      ['laboratory', 'Laboratory', 'text', true], ['status', 'Status', 'select:Active,Maintenance,Retired', true]
    ],
    staff: [
      ['name', 'Full name', 'text', true], ['role', 'Role', 'text', true],
      ['status', 'Status', 'select:Active,Inactive', true]
    ],
    maintenance: [
      ['computer', 'Computer asset tag', 'text', true], ['task', 'Maintenance task', 'text', true],
      ['date', 'Scheduled date', 'date', true], ['status', 'Status', 'select:Scheduled,In progress,Completed,Canceled', true]
    ],
    parts: [
      ['name', 'Part name', 'text', true], ['category', 'Category', 'text', true],
      ['quantity', 'Quantity', 'number', true], ['status', 'Status', 'select:In stock,Low stock,Out of stock', true]
    ]
  };

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        ['computers', 'staff', 'maintenance', 'parts', 'tickets'].forEach((storeName) => {
          if (!database.objectStoreNames.contains(storeName)) database.createObjectStore(storeName, { keyPath: 'id' });
        });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getAll(storeName) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const request = database.transaction(storeName, 'readonly').objectStore(storeName).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function putRecord(storeName, record) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const request = database.transaction(storeName, 'readwrite').objectStore(storeName).put(record);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function deleteRecord(storeName, id) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const request = database.transaction(storeName, 'readwrite').objectStore(storeName).delete(Number(id));
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async function seedStore(storeName) {
    const records = await getAll(storeName);
    if (records.length) return;
    const database = await openDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      seed[storeName].forEach((record) => store.put(record));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  function escapeHtml(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
  }

  function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast); }
    toast.textContent = message; toast.classList.add('is-visible');
    clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function statCard(label, value, foot) {
    return `<article class="stat-card"><span class="stat-label">${escapeHtml(label)}</span><strong class="stat-value">${escapeHtml(value)}</strong><span class="stat-foot">${escapeHtml(foot)}</span></article>`;
  }

  async function renderDashboard() {
    await Promise.all(['computers', 'staff', 'maintenance', 'parts'].map(seedStore));
    await seedTickets();
    const [computers, staff, maintenance, parts, tickets] = await Promise.all(['computers', 'staff', 'maintenance', 'parts', 'tickets'].map(getAll));
    const openTickets = tickets.filter((ticket) => ticket.status !== 'Resolved').length;
    document.querySelector('#workspace-content').innerHTML = `
      <div class="stat-grid" aria-label="Workspace summary">
        ${statCard('Computers', computers.length, 'Registered assets')}
        ${statCard('Open tickets', openTickets, 'Awaiting resolution')}
        ${statCard('Maintenance', maintenance.length, 'Scheduled activities')}
        ${statCard('Staff', staff.length, 'Active and inactive users')}
        ${statCard('Parts', parts.reduce((sum, part) => sum + Number(part.quantity), 0), 'Units in inventory')}
      </div>
      <section class="panel"><div class="panel-heading"><div><h2>Recent maintenance</h2><p>Upcoming and in-progress work</p></div><a class="button button-secondary" href="workspace.html?section=maintenance">Manage maintenance</a></div>
        <div class="table-wrap"><table class="ticket-table"><thead><tr><th>Computer</th><th>Task</th><th>Date</th><th>Status</th></tr></thead><tbody>${maintenance.slice(0, 5).map((item) => `<tr><td><strong>${escapeHtml(item.computer)}</strong></td><td>${escapeHtml(item.task)}</td><td>${escapeHtml(item.date)}</td><td>${escapeHtml(item.status)}</td></tr>`).join('')}</tbody></table></div>
      </section>`;
  }

  async function seedTickets() {
    const existing = await getAll('tickets');
    if (existing.length) return;
    const tickets = [
      { id: 1048, computerId: 14, reportedBy: 3, dateReported: '2026-11-19', problem: 'Computer will not boot.', priority: 'High', status: 'Open' },
      { id: 1047, computerId: 6, reportedBy: 5, dateReported: '2026-11-18', problem: 'Monitor flickers.', priority: 'Medium', status: 'In progress' },
      { id: 1046, computerId: 9, reportedBy: 7, dateReported: '2026-11-17', problem: 'Network adapter issue.', priority: 'Low', status: 'Waiting for parts' },
      { id: 1045, computerId: 21, reportedBy: 3, dateReported: '2026-11-15', problem: 'OS startup failure.', priority: 'Medium', status: 'Resolved' },
      { id: 1044, computerId: 12, reportedBy: 3, dateReported: '2026-11-14', problem: 'Fan is loud.', priority: 'High', status: 'In progress' }
    ];
    for (const ticket of tickets) await putRecord('tickets', ticket);
  }

  async function renderRecords(storeName) {
    await seedStore(storeName);
    let records = await getAll(storeName);
    const fields = fieldDefinitions[storeName];
    const labelField = storeName === 'parts' ? 'name' : storeName === 'maintenance' ? 'task' : 'name';

    const renderTable = () => {
      records = records.slice().sort((a, b) => Number(a.id) - Number(b.id));
      document.querySelector('#workspace-content').innerHTML = `
        <section class="panel"><div class="panel-heading"><div><h2>All records</h2><p>${records.length} ${records.length === 1 ? 'record' : 'records'}</p></div></div>
          <div class="table-wrap"><table class="ticket-table"><thead><tr>${fields.map((field) => `<th>${escapeHtml(field[1])}</th>`).join('')}<th><span class="visually-hidden">Actions</span></th></tr></thead>
          <tbody>${records.map((record) => `<tr>${fields.map((field) => `<td><strong>${escapeHtml(record[field[0]])}</strong></td>`).join('')}<td><div class="row-actions"><button type="button" class="row-delete" data-action="edit" data-id="${record.id}">Edit</button><button type="button" class="row-delete" data-action="delete" data-id="${record.id}">Delete</button></div></td></tr>`).join('')}</tbody></table></div>
        </section>`;

      document.querySelectorAll('[data-action]').forEach((button) => {
        button.addEventListener('click', async () => {
          const record = records.find((item) => item.id === Number(button.dataset.id));
          if (button.dataset.action === 'delete') {
            if (!confirm(`Delete ${record[labelField]}?`)) return;
            await deleteRecord(storeName, record.id); records = await getAll(storeName); renderTable(); showToast('Record deleted.');
          } else openDialog(storeName, record);
        });
      });
    };

    renderTable();
  }

  function openDialog(storeName, record = null) {
    const dialog = document.querySelector('#record-dialog');
    const fieldsContainer = document.querySelector('#record-fields');
    document.querySelector('#dialog-title').textContent = record ? 'Edit record' : 'Add record';
    fieldsContainer.innerHTML = fieldDefinitions[storeName].map(([key, label, type, required]) => {
      const value = record ? escapeHtml(record[key]) : '';
      let input;
      if (type.startsWith('select:')) {
        const options = type.slice(7).split(',').map((option) => `<option${value === option ? ' selected' : ''}>${escapeHtml(option)}</option>`).join('');
        input = `<select name="${key}" ${required ? 'required' : ''}><option value="" disabled${record ? '' : ' selected'}>Choose ${escapeHtml(label.toLowerCase())}</option>${options}</select>`;
      } else input = `<input name="${key}" type="${type}" value="${value}" ${required ? 'required' : ''}>`;
      return `<div class="field field-full"><label>${escapeHtml(label)}</label>${input}</div>`;
    }).join('');

    const form = document.querySelector('#record-form');
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form).entries());
      const existingIds = await getAll(storeName);
      const id = record ? record.id : existingIds.reduce((maximum, item) => Math.max(maximum, Number(item.id)), 0) + 1;
      await putRecord(storeName, { id, ...values, ...(storeName === 'parts' ? { quantity: Number(values.quantity) } : {}) });
      dialog.close(); showToast(record ? 'Record updated.' : 'Record created.');
      renderRecords(storeName);
    };
    dialog.showModal();
  }

  async function init() {
    const section = new URLSearchParams(location.search).get('section') || 'dashboard';
    if (!sections[section]) return;
    const config = sections[section];
    document.querySelector('#page-title').textContent = config.title;
    document.querySelector('#crumb-title').textContent = config.title;
    document.querySelector('#page-eyebrow').textContent = config.eyebrow;
    document.querySelector('#page-description').textContent = config.description;
    document.querySelectorAll('[data-section-link]').forEach((link) => link.classList.toggle('is-active', link.dataset.sectionLink === section));

    const addButton = document.querySelector('#add-record-button');
    addButton.hidden = section === 'dashboard';
    addButton.addEventListener('click', () => openDialog(section));
    document.querySelector('#dialog-cancel').addEventListener('click', () => document.querySelector('#record-dialog').close());

    if (section === 'dashboard') await renderDashboard();
    else await renderRecords(section);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
