import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const blank = {
  computer_id: '',
  reported_by: '',
  date_reported: new Date().toISOString().slice(0, 10),
  priority: '',
  current_status: 'Open',
  problem_description: ''
};

export default function TicketForm({ ticket, onSave }) {
  const [values, setValues] = useState(blank);
  const [computers, setComputers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.computers(), api.staff()])
      .then(([computerRows, staffRows]) => {
        setComputers(computerRows);
        setStaff(staffRows);
      })
      .catch(() => setFeedback('Lookup options could not be loaded.'));
  }, []);

  useEffect(() => {
    if (ticket) {
      setValues({
        computer_id: String(ticket.computer_id),
        reported_by: String(ticket.reported_by),
        date_reported: String(ticket.date_reported).slice(0, 10),
        priority: ticket.priority,
        current_status: ticket.current_status,
        problem_description: ticket.problem_description
      });
    }
  }, [ticket]);

  const validate = () => {
    const next = {};
    if (!values.computer_id) next.computer_id = 'Choose a computer.';
    if (!values.reported_by) next.reported_by = 'Choose a staff member.';
    if (!values.date_reported) next.date_reported = 'Enter a date.';
    if (!['Low', 'Medium', 'High'].includes(values.priority)) next.priority = 'Choose a priority.';
    if (!['Open', 'In progress', 'Waiting for parts', 'Resolved'].includes(values.current_status)) next.current_status = 'Choose a status.';
    if (values.problem_description.trim().length < 5) next.problem_description = 'Use at least 5 characters.';
    if (values.problem_description.trim().length > 500) next.problem_description = 'Use 500 characters or fewer.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setFeedback('');
    try {
      await onSave({
        ...values,
        computer_id: Number(values.computer_id),
        reported_by: Number(values.reported_by)
      });
    } catch (failure) {
      if (failure?.data?.errors) setErrors(failure.data.errors);
      else setFeedback('The ticket could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const change = (event) => setValues({ ...values, [event.target.name]: event.target.value });

  return (
    <section className="panel form-panel">
      <form onSubmit={submit} noValidate>
        {feedback && <p className="state-message state-error" role="alert">{feedback}</p>}
        <div className="form-grid">
          <div className="field"><label htmlFor="computer_id">Computer *</label>
            <select id="computer_id" name="computer_id" value={values.computer_id} onChange={change} aria-invalid={Boolean(errors.computer_id)} aria-describedby="computer-id-error">
              <option value="">Choose a computer</option>{computers.map((computer) => <option key={computer.computer_id} value={computer.computer_id}>{computer.asset_tag} - {computer.brand} {computer.model}</option>)}
            </select>{errors.computer_id && <small className="field-error" id="computer-id-error">{errors.computer_id}</small>}
          </div>
          <div className="field"><label htmlFor="reported_by">Reported by *</label>
            <select id="reported_by" name="reported_by" value={values.reported_by} onChange={change} aria-invalid={Boolean(errors.reported_by)}>
              <option value="">Choose a staff member</option>{staff.map((person) => <option key={person.staff_id} value={person.staff_id}>{person.full_name} - {person.role}</option>)}
            </select>{errors.reported_by && <small className="field-error">{errors.reported_by}</small>}
          </div>
          <div className="field"><label htmlFor="date_reported">Date reported *</label><input id="date_reported" name="date_reported" type="date" value={values.date_reported} onChange={change} />{errors.date_reported && <small className="field-error">{errors.date_reported}</small>}</div>
          <div className="field"><label htmlFor="priority">Priority *</label><select id="priority" name="priority" value={values.priority} onChange={change}><option value="">Choose priority</option><option>Low</option><option>Medium</option><option>High</option></select>{errors.priority && <small className="field-error">{errors.priority}</small>}</div>
          <div className="field"><label htmlFor="current_status">Current status *</label><select id="current_status" name="current_status" value={values.current_status} onChange={change}><option>Open</option><option>In progress</option><option>Waiting for parts</option><option>Resolved</option></select>{errors.current_status && <small className="field-error">{errors.current_status}</small>}</div>
          <div className="field field-full"><label htmlFor="problem_description">Problem description *</label><textarea id="problem_description" name="problem_description" rows="5" maxLength="500" value={values.problem_description} onChange={change} /><div className="field-meta"><small>{values.problem_description.length} / 500</small></div>{errors.problem_description && <small className="field-error">{errors.problem_description}</small>}</div>
        </div>
        <div className="form-actions"><Link className="button button-secondary" to="/tickets">Cancel</Link><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save ticket'}</button></div>
      </form>
    </section>
  );
}
