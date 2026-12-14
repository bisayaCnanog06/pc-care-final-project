import { Link } from 'react-router-dom';

export default function TicketTable({ tickets, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="ticket-table">
        <thead><tr><th>Ticket</th><th>Computer</th><th>Reported by</th><th>Date</th><th>Priority</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.ticket_id}>
              <td data-label="Ticket"><Link className="ticket-id" to={`/tickets/${ticket.ticket_id}`}>#{ticket.ticket_id}</Link></td>
              <td data-label="Computer"><strong>{ticket.asset_tag}</strong><span className="cell-subtitle">{ticket.brand} {ticket.model}</span></td>
              <td data-label="Reported by">{ticket.reported_by_name}</td>
              <td data-label="Date">{String(ticket.date_reported).slice(0, 10)}</td>
              <td data-label="Priority"><span className={`priority priority-${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td>
              <td data-label="Status"><span className={`status status-${ticket.current_status === 'Resolved' ? 'resolved' : 'open'}`}>{ticket.current_status}</span></td>
              <td data-label="Actions"><div className="row-actions"><Link to={`/tickets/${ticket.ticket_id}`}>View</Link><Link to={`/tickets/${ticket.ticket_id}/edit`}>Edit</Link><button type="button" className="row-delete" onClick={() => onDelete(ticket)}>Delete</button></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
