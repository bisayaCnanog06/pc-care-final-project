require('dotenv').config();

const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
app.use(express.json({ limit: '100kb' }));

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins = new Set([
  clientUrl,
  'http://localhost:5173',
  'https://pc-care-final-project-client.vercel.app'
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed'));
  }
}));

const positiveId = (value) => /^[1-9]\d*$/.test(String(value));
const priorities = new Set(['Low', 'Medium', 'High']);
const statuses = new Set(['Open', 'In progress', 'Waiting for parts', 'Resolved']);

function validateTicket(body) {
  const errors = {};
  const computerId = Number(body.computer_id);
  const reportedBy = Number(body.reported_by);
  const problem = typeof body.problem_description === 'string'
    ? body.problem_description.trim()
    : '';
  const dateReported = body.date_reported;
  const priority = body.priority;
  const currentStatus = body.current_status;

  if (!positiveId(computerId)) errors.computer_id = 'Choose a valid computer.';
  if (!positiveId(reportedBy)) errors.reported_by = 'Choose a valid staff member.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateReported || ''))) {
    errors.date_reported = 'Enter a valid date.';
  }
  if (problem.length < 5) errors.problem_description = 'Use at least 5 characters.';
  if (problem.length > 500) errors.problem_description = 'Use 500 characters or fewer.';
  if (!priorities.has(priority)) errors.priority = 'Choose Low, Medium, or High.';
  if (!statuses.has(currentStatus)) errors.current_status = 'Choose a valid status.';

  return {
    errors,
    value: {
      computer_id: computerId,
      reported_by: reportedBy,
      date_reported: dateReported,
      problem_description: problem,
      priority,
      current_status: currentStatus
    }
  };
}

function logAndSend(res, error) {
  console.error(error);
  return res.status(500).json({ error: 'We could not complete the request.' });
}

const ticketSelect = `
  SELECT rt.ticket_id, rt.computer_id, rt.reported_by, rt.date_reported,
         rt.problem_description, rt.priority, rt.current_status,
         c.asset_tag, c.brand, c.model,
         s.full_name AS reported_by_name
  FROM repair_ticket rt
  JOIN computer c ON c.computer_id = rt.computer_id
  JOIN staff s ON s.staff_id = rt.reported_by
`;

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api/computers', async (request, response) => {
  try {
    const { rows } = await pool.query(`
      SELECT computer_id, asset_tag, brand, model
      FROM computer
      ORDER BY asset_tag
    `);
    response.json(rows);
  } catch (error) {
    logAndSend(response, error);
  }
});

app.get('/api/staff', async (request, response) => {
  try {
    const { rows } = await pool.query(`
      SELECT staff_id, full_name, role
      FROM staff
      ORDER BY full_name
    `);
    response.json(rows);
  } catch (error) {
    logAndSend(response, error);
  }
});

app.get('/api/repair-tickets', async (request, response) => {
  try {
    const q = String(request.query.q || '').trim();
    const priority = String(request.query.priority || '');
    const status = String(request.query.status || '');
    const conditions = [];
    const values = [];

    if (q) {
      values.push(`%${q}%`);
      conditions.push(`(
        CAST(rt.ticket_id AS TEXT) ILIKE $${values.length}
        OR c.asset_tag ILIKE $${values.length}
        OR c.brand ILIKE $${values.length}
        OR c.model ILIKE $${values.length}
        OR s.full_name ILIKE $${values.length}
        OR rt.problem_description ILIKE $${values.length}
      )`);
    }
    if (priorities.has(priority)) {
      values.push(priority);
      conditions.push(`rt.priority = $${values.length}`);
    }
    if (statuses.has(status)) {
      values.push(status);
      conditions.push(`rt.current_status = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `${ticketSelect} ${where} ORDER BY rt.ticket_id DESC`,
      values
    );
    response.json(rows);
  } catch (error) {
    logAndSend(response, error);
  }
});

app.get('/api/repair-tickets/:id', async (request, response) => {
  const id = request.params.id;
  if (!positiveId(id)) {
    return response.status(400).json({ error: 'Ticket ID must be a positive whole number.' });
  }
  try {
    const { rows } = await pool.query(`${ticketSelect} WHERE rt.ticket_id = $1`, [Number(id)]);
    if (!rows.length) return response.status(404).json({ error: 'Ticket not found.' });
    response.json(rows[0]);
  } catch (error) {
    logAndSend(response, error);
  }
});

app.post('/api/repair-tickets', async (request, response) => {
  const { errors, value } = validateTicket(request.body);
  if (Object.keys(errors).length) return response.status(400).json({ errors });

  try {
    const result = await pool.query(`
      INSERT INTO repair_ticket
        (computer_id, reported_by, date_reported, problem_description, priority, current_status)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `, [value.computer_id, value.reported_by, value.date_reported,
        value.problem_description, value.priority, value.current_status]);
    const record = await pool.query(
      `${ticketSelect} WHERE rt.ticket_id = $1`,
      [result.rows[0].ticket_id]
    );
    response.status(201).json(record.rows[0]);
  } catch (error) {
    logAndSend(response, error);
  }
});

app.put('/api/repair-tickets/:id', async (request, response) => {
  const id = request.params.id;
  if (!positiveId(id)) {
    return response.status(400).json({ error: 'Ticket ID must be a positive whole number.' });
  }
  const { errors, value } = validateTicket(request.body);
  if (Object.keys(errors).length) return response.status(400).json({ errors });

  try {
    const result = await pool.query(`
      UPDATE repair_ticket
      SET computer_id = $1, reported_by = $2, date_reported = $3,
          problem_description = $4, priority = $5, current_status = $6
      WHERE ticket_id = $7
      RETURNING *
    `, [value.computer_id, value.reported_by, value.date_reported,
        value.problem_description, value.priority, value.current_status, Number(id)]);

    if (!result.rowCount) return response.status(404).json({ error: 'Ticket not found.' });
    const record = await pool.query(
      `${ticketSelect} WHERE rt.ticket_id = $1`,
      [Number(id)]
    );
    response.json(record.rows[0]);
  } catch (error) {
    logAndSend(response, error);
  }
});

app.delete('/api/repair-tickets/:id', async (request, response) => {
  const id = request.params.id;
  if (!positiveId(id)) {
    return response.status(400).json({ error: 'Ticket ID must be a positive whole number.' });
  }
  try {
    const result = await pool.query(
      'DELETE FROM repair_ticket WHERE ticket_id = $1',
      [Number(id)]
    );
    if (!result.rowCount) return response.status(404).json({ error: 'Ticket not found.' });
    response.status(204).send();
  } catch (error) {
    logAndSend(response, error);
  }
});

app.use((request, response) => {
  response.status(404).json({ error: 'Route not found.' });
});

const port = Number(process.env.PORT) || 3000;
if (require.main === module) {
  app.listen(port, () => console.log(`PC CARE API listening on port ${port}`));
}

module.exports = app;
