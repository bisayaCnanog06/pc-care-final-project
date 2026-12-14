(() => {
  const DB_NAME = 'pc-care';
  const STORE_NAME = 'tickets';
  const DB_VERSION = 2;

  const computers = {
    14: { label: 'LAB-A-014', model: 'Acer Veriton M4' },
    6: { label: 'LAB-B-006', model: 'Dell OptiPlex 3080' },
    9: { label: 'LAB-A-009', model: 'HP ProDesk 400 G6' },
    21: { label: 'LAB-C-021', model: 'Lenovo ThinkCentre M720' },
    12: { label: 'LAB-B-012', model: 'Acer Veriton X5' }
  };

  const staff = {
    3: 'Jaymar Gonzaga',
    5: 'Mark Dañez',
    7: 'Kurt Cobain'
  };

  const initialTickets = [
    { id: 1048, computerId: 14, reportedBy: 3, dateReported: '2026-11-19', problem: 'Computer will not boot past the BIOS screen.', priority: 'High', status: 'Open' },
    { id: 1047, computerId: 6, reportedBy: 5, dateReported: '2026-11-18', problem: 'Monitor flickers when the desktop is opened.', priority: 'Medium', status: 'In progress' },
    { id: 1046, computerId: 9, reportedBy: 7, dateReported: '2026-11-17', problem: 'Ethernet adapter intermittently loses network access.', priority: 'Low', status: 'Waiting for parts' },
    { id: 1045, computerId: 21, reportedBy: 3, dateReported: '2026-11-15', problem: 'Operating system failed to start after a power outage.', priority: 'Medium', status: 'Resolved' },
    { id: 1044, computerId: 12, reportedBy: 3, dateReported: '2026-11-14', problem: 'Power button is unresponsive and fan is loud.', priority: 'High', status: 'In progress' }
  ];

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        ['tickets', 'computers', 'staff', 'maintenance', 'parts'].forEach((storeName) => {
          if (!database.objectStoreNames.contains(storeName)) {
            database.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function transaction(mode, operation) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const store = database.transaction(STORE_NAME, mode).objectStore(STORE_NAME);
      const request = operation(store);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getTickets() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function getTicket(id) {
    return transaction('readonly', (store) => store.get(Number(id)));
  }

  async function saveTicket(ticket) {
    return transaction('readwrite', (store) => store.put(ticket));
  }

  async function deleteTicket(id) {
    return transaction('readwrite', (store) => store.delete(Number(id)));
  }

  async function seedIfEmpty() {
    const tickets = await getTickets();
    if (tickets.length) return;
    const database = await openDatabase();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      initialTickets.forEach((ticket) => store.put(ticket));
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  function formatDate(value) {
    const date = new Date(`${value}T00:00:00`);
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
  }

  function statusClass(status) {
    return {
      Open: 'status-open',
      'In progress': 'status-progress',
      'Waiting for parts': 'status-waiting',
      Resolved: 'status-resolved'
    }[status] || 'status-open';
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function showToast(message, type = 'success') {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = `toast toast-${type} is-visible`;
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 3000);
  }

  async function renderList() {
    const tbody = document.querySelector('.ticket-table tbody');
    if (!tbody) return;

    await seedIfEmpty();
    let tickets = await getTickets();
    const searchInput = document.querySelector('.search-control input');
    const statusFilter = document.querySelectorAll('.filter-control select')[0];
    const priorityFilter = document.querySelectorAll('.filter-control select')[1];

    const render = () => {
      const query = searchInput.value.trim().toLowerCase();
      const status = statusFilter.value;
      const priority = priorityFilter.value;
      let filtered = tickets.slice().sort((a, b) => b.id - a.id);

      if (query) {
        filtered = filtered.filter((ticket) => {
          const computer = computers[ticket.computerId];
          return [ticket.id, computer?.label, computer?.model, staff[ticket.reportedBy], ticket.problem]
            .join(' ').toLowerCase().includes(query);
        });
      }
      if (status !== 'All statuses') filtered = filtered.filter((ticket) => ticket.status === status);
      if (priority !== 'All priorities') filtered = filtered.filter((ticket) => ticket.priority === priority);

      const total = tickets.length;
      const awaiting = tickets.filter((ticket) => ticket.status !== 'Resolved').length;
      const resolved = tickets.filter((ticket) => ticket.status === 'Resolved').length;
      const values = document.querySelectorAll('.stat-value');
      if (values.length === 3) {
        values[0].textContent = String(total).padStart(2, '0');
        values[1].textContent = String(awaiting).padStart(2, '0');
        values[2].textContent = String(resolved).padStart(2, '0');
      }

      document.querySelector('.nav-count').textContent = String(total).padStart(2, '0');
      document.querySelector('.record-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'}`;

      tbody.innerHTML = filtered.map((ticket) => {
        const computer = computers[ticket.computerId];
        const priorityClass = ticket.priority.toLowerCase();
        return `<tr>
          <td data-label="Ticket"><a class="ticket-id" href="form.html?id=${ticket.id}">#${ticket.id}</a></td>
          <td data-label="Computer"><strong>${escapeHtml(computer?.label || 'Unknown')}</strong><span class="cell-subtitle">${escapeHtml(computer?.model || '')}</span></td>
          <td data-label="Reported by">${escapeHtml(staff[ticket.reportedBy] || 'Unknown')}</td>
          <td data-label="Date reported">${formatDate(ticket.dateReported)}</td>
          <td data-label="Priority"><span class="priority priority-${priorityClass}">${escapeHtml(ticket.priority)}</span></td>
          <td data-label="Current status"><span class="status ${statusClass(ticket.status)}"><span></span>${escapeHtml(ticket.status)}</span></td>
          <td data-label="Actions"><div class="row-actions"><a href="form.html?id=${ticket.id}&view=1">View</a><a href="form.html?id=${ticket.id}">Edit</a><button type="button" class="row-delete" data-id="${ticket.id}" aria-label="Delete ticket ${ticket.id}">Delete</button></div></td>
        </tr>`;
      }).join('');

      const footer = document.querySelector('.table-footer > span');
      if (footer) footer.innerHTML = `Showing <strong>1-${filtered.length}</strong> of <strong>${filtered.length}</strong> tickets`;
      const emptyExample = document.querySelector('.empty-state-example');
      if (emptyExample) emptyExample.hidden = filtered.length > 0;
      document.querySelector('.ticket-table').hidden = filtered.length === 0;

      tbody.querySelectorAll('.row-delete').forEach((button) => {
        button.addEventListener('click', async () => {
          const id = button.dataset.id;
          if (!window.confirm(`Delete ticket #${id}? This cannot be undone.`)) return;
          await deleteTicket(id);
          tickets = await getTickets();
          render();
          showToast(`Ticket #${id} deleted.`);
        });
      });
    };

    searchInput.addEventListener('input', render);
    statusFilter.addEventListener('change', render);
    priorityFilter.addEventListener('change', render);
    document.querySelector('.empty-state-example .button')?.addEventListener('click', () => {
      searchInput.value = '';
      statusFilter.value = 'All statuses';
      priorityFilter.value = 'All priorities';
      render();
    });
    render();
  }

  async function renderForm() {
    const form = document.querySelector('.form-panel form');
    if (!form) return;

    await seedIfEmpty();
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const viewing = params.get('view') === '1';
    const ticketId = document.querySelector('#ticket-id');
    const problem = document.querySelector('#problem');
    const charCount = document.querySelector('.char-count');

    if (id) {
      const ticket = await getTicket(id);
      if (!ticket) {
        showToast('Ticket not found.', 'error');
        return;
      }
      ticketId.value = `#${ticket.id}`;
      document.querySelector('#computer-id').value = String(ticket.computerId);
      document.querySelector('#reported-by').value = String(ticket.reportedBy);
      document.querySelector('#date-reported').value = ticket.dateReported;
      document.querySelector('#priority').value = ticket.priority;
      document.querySelector('#current-status').value = ticket.status;
      problem.value = ticket.problem;
      charCount.textContent = `${ticket.problem.length} / 500`;
      document.querySelector('.page-heading h1').textContent = viewing ? 'View repair ticket' : 'Edit repair ticket';
      document.querySelector('.breadcrumbs strong').textContent = viewing ? 'View ticket' : 'Edit ticket';
      if (viewing) {
        form.querySelectorAll('input, select, textarea, button').forEach((control) => {
          if (control.type !== 'button' && control.type !== 'submit') control.disabled = true;
        });
        form.querySelector('.form-actions .button-primary')?.remove();
      }
    } else {
      document.querySelector('#date-reported').value = new Date().toISOString().slice(0, 10);
    }

    problem.addEventListener('input', () => {
      charCount.textContent = `${problem.value.length} / 500`;
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const existing = id ? await getTicket(id) : null;
      let ticketIdValue = existing?.id;
      if (!ticketIdValue) {
        const tickets = await getTickets();
        ticketIdValue = tickets.reduce((maximum, ticket) => Math.max(maximum, ticket.id), 1048) + 1;
      }

      const ticket = {
        id: ticketIdValue,
        computerId: Number(document.querySelector('#computer-id').value),
        reportedBy: Number(document.querySelector('#reported-by').value),
        dateReported: document.querySelector('#date-reported').value,
        problem: problem.value.trim(),
        priority: document.querySelector('#priority').value,
        status: document.querySelector('#current-status').value
      };

      await saveTicket(ticket);
      showToast(existing ? `Ticket #${ticket.id} updated.` : `Ticket #${ticket.id} created.`);
      window.setTimeout(() => { window.location.href = 'list.html'; }, 500);
    });

    const saveButton = form.querySelector('.form-actions .button-primary');
    saveButton?.addEventListener('click', () => form.requestSubmit());
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderList();
    renderForm();
  });
})();
