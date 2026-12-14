import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { api } from './api';
import TicketTable from './components/TicketTable';
import TicketForm from './components/TicketForm';

function Layout({ children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/tickets" aria-label="PC CARE repair tickets">
          <span className="brand-mark">PC</span>
          <span><strong>PC CARE</strong><small>Lab support</small></span>
        </Link>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="primary-nav" aria-label="Main navigation">
          <NavLink className="nav-link" to="/tickets">Repair Tickets</NavLink>
        </nav>
        <div className="sidebar-note"><span className="online-dot" /><span><strong>PC CARE</strong><small>Supabase API</small></span></div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}

function ListPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [filters, setFilters] = useState({ q: '', priority: '', status: '' });

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      setTickets(await api.repairTickets.list(filters));
    } catch {
      setError('The ticket list could not be loaded.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filters]);

  const remove = async (ticket) => {
    if (!window.confirm(`Delete ticket #${ticket.ticket_id}? This cannot be undone.`)) return;
    try {
      await api.repairTickets.delete(ticket.ticket_id);
      setMessage(`Ticket #${ticket.ticket_id} deleted.`);
      await load();
    } catch (failure) {
      setError(failure?.status === 404 ? 'That ticket no longer exists.' : 'The ticket could not be deleted.');
    }
  };

  const awaiting = tickets.filter((ticket) => ticket.current_status !== 'Resolved').length;
  const resolved = tickets.filter((ticket) => ticket.current_status === 'Resolved').length;

  return (
    <section className="page-content">
      <div className="page-heading">
        <div><p className="eyebrow">TICKET MANAGEMENT</p><h1>Repair tickets</h1><p className="page-description">Track reported computer issues from report to resolution.</p></div>
        <Link className="button button-primary" to="/tickets/new">+ Add ticket</Link>
      </div>

      <div className="stat-grid" aria-label="Ticket summary">
        <article className="stat-card"><span className="stat-label">Total tickets</span><strong className="stat-value">{tickets.length}</strong></article>
        <article className="stat-card"><span className="stat-label">Awaiting repair</span><strong className="stat-value">{awaiting}</strong></article>
        <article className="stat-card"><span className="stat-label">Resolved</span><strong className="stat-value">{resolved}</strong></article>
      </div>

      <section className="panel">
        <div className="panel-heading"><div><h2>All repair tickets</h2><p>{tickets.length} {tickets.length === 1 ? 'record' : 'records'}</p></div></div>
        <div className="toolbar" aria-label="Search and filter tickets">
          <label className="search-control">
            <span className="visually-hidden">Search tickets</span>
            <input type="search" value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} placeholder="Search tickets..." />
          </label>
          <label className="filter-control"><span>Status</span>
            <select value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
              <option value="">All statuses</option><option>Open</option><option>In progress</option><option>Waiting for parts</option><option>Resolved</option>
            </select>
          </label>
          <label className="filter-control"><span>Priority</span>
            <select value={filters.priority} onChange={(event) => setFilters({ ...filters, priority: event.target.value })}>
              <option value="">All priorities</option><option>High</option><option>Medium</option><option>Low</option>
            </select>
          </label>
        </div>
        {loading && <p className="state-message" role="status">Loading tickets...</p>}
        {!loading && error && <p className="state-message state-error" role="alert">{error}</p>}
        {!loading && !error && tickets.length === 0 && <p className="state-message">No tickets match your search or filters.</p>}
        {!loading && !error && tickets.length > 0 && <TicketTable tickets={tickets} onDelete={remove} />}
      </section>
      {message && <div className="toast is-visible" role="status">{message}</div>}
    </section>
  );
}

function FormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.repairTickets.get(id)
      .then(setTicket)
      .catch((failure) => setError(failure?.status === 404 ? 'Ticket not found.' : 'The ticket could not be loaded.'))
      .finally(() => setLoading(false));
  }, [id]);

  const save = async (body) => {
    const saved = id
      ? await api.repairTickets.update(id, body)
      : await api.repairTickets.create(body);
    navigate(`/tickets/${saved.ticket_id}`);
  };

  if (loading) return <p className="state-message">Loading ticket...</p>;
  if (error) return <section className="page-content"><p className="state-message state-error" role="alert">{error}</p><Link className="button button-secondary" to="/tickets">Back to tickets</Link></section>;
  return (
    <section className="page-content">
      <div className="page-heading"><div><p className="eyebrow">TICKET MANAGEMENT</p><h1>{id ? 'Edit repair ticket' : 'Add repair ticket'}</h1></div></div>
      <TicketForm ticket={ticket} onSave={save} />
    </section>
  );
}

function DetailPage() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.repairTickets.get(id)
      .then(setTicket)
      .catch((failure) => setError(failure?.status === 404 ? 'Ticket not found.' : 'The ticket could not be loaded.'));
  }, [id]);

  if (error) return <p className="state-message state-error" role="alert">{error}</p>;
  if (!ticket) return <p className="state-message" role="status">Loading ticket...</p>;

  return (
    <section className="page-content">
      <div className="page-heading"><div><p className="eyebrow">TICKET DETAILS</p><h1>Ticket #{ticket.ticket_id}</h1></div><div className="heading-actions"><Link className="button button-secondary" to="/tickets">Back</Link><Link className="button button-primary" to={`/tickets/${ticket.ticket_id}/edit`}>Edit</Link></div></div>
      <section className="panel detail-grid">
        <div><span>Computer</span><strong>{ticket.asset_tag}</strong><small>{ticket.brand} {ticket.model}</small></div>
        <div><span>Reported by</span><strong>{ticket.reported_by_name}</strong></div>
        <div><span>Date reported</span><strong>{String(ticket.date_reported).slice(0, 10)}</strong></div>
        <div><span>Priority</span><strong>{ticket.priority}</strong></div>
        <div><span>Status</span><strong>{ticket.current_status}</strong></div>
        <div className="detail-full"><span>Problem description</span><p>{ticket.problem_description}</p></div>
      </section>
    </section>
  );
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ListPage />} />
        <Route path="/tickets" element={<ListPage />} />
        <Route path="/tickets/new" element={<FormPage />} />
        <Route path="/tickets/:id" element={<DetailPage />} />
        <Route path="/tickets/:id/edit" element={<FormPage />} />
      </Routes>
    </Layout>
  );
}
