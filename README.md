# PC CARE

PC CARE is a repair-ticket management application for school computer laboratories. It uses a React and Vite client, a Node.js and Express API, and a PostgreSQL database hosted in Supabase.

## Live deployment

Add the live client URL here after deployment:

- Client: `https://pc-care-final-project-client.vercel.app`
- API: `https://pc-care-final-project-server.vercel.app`

## Team

Add each member and role:

| Member | Role |
|---|---|
| Mark Joseph R. Dañez | Full-stack development, database setup, GitHub, and deployment |
| Jaymar Randell V. Gonzaga | Front-end, database testing, documentation, and quality review |

## Major table

`repair_ticket` is the full-CRUD table.

| Column | PostgreSQL type | Rules |
|---|---|---|
| `ticket_id` | `SERIAL` | Primary key |
| `computer_id` | `INT` | Required; foreign key to `computer.computer_id` |
| `reported_by` | `INT` | Required; foreign key to `staff.staff_id` |
| `date_reported` | `DATE` | Required; default current date |
| `problem_description` | `TEXT` | Required; 5–500 characters |
| `priority` | `VARCHAR(10)` | Required; Low, Medium, or High |
| `current_status` | `VARCHAR(40)` | Required; Open, In progress, Waiting for parts, or Resolved |

Supporting lookup tables include `laboratory`, `computer`, `staff`, `parts`, `repair_assignment`, `maintenance_schedule`, `status_history`, `repair_activity`, and `ticket_parts`.

## API routes

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/repair-tickets?q=&priority=&status=` | Search, filter, and list tickets |
| `GET` | `/api/repair-tickets/:id` | View one ticket |
| `POST` | `/api/repair-tickets` | Create a ticket |
| `PUT` | `/api/repair-tickets/:id` | Update a ticket |
| `DELETE` | `/api/repair-tickets/:id` | Delete a ticket |
| `GET` | `/api/computers` | Computer dropdown options |
| `GET` | `/api/staff` | Staff dropdown options |

Every database statement uses `pool.query(sql, [values])` with numbered PostgreSQL placeholders. Every `POST` and `PUT` request is checked on the server.

## Database files

- `database/db_project.sql` — reconstructed MySQL structure export. Replace it with the group's original MySQL Workbench or phpMyAdmin export if that file is available.
- `database/supabase_schema.sql` — PostgreSQL schema for Supabase.
- `database/seed.sql` — lookup and 16 realistic repair-ticket seed records.

The original project folder did not contain an executable SQL export, so the SQL here was reconstructed from `PC_CARE_DDL_Tables.docx`. Confirm it against the group's submitted database before final hosting.

## Changes from the Database project

- Added `repair_ticket.reported_by` as a staff foreign key, rather than keeping the provisional name text.
- Added `repair_ticket.current_status` to the reconstructed major-table schema. This allows the CRUD interface to track the ticket's current status; `status_history` remains available for historical updates.
- Changed MySQL types and constraints to PostgreSQL equivalents in `supabase_schema.sql`.
- The API and UI use lower-case, snake-case PostgreSQL column names.

## Local setup

Prerequisites: Node.js 18 or newer and a Supabase project.

1. In Supabase, open SQL Editor and run `database/supabase_schema.sql`.
2. Run `database/seed.sql` to add sample data.
3. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL` to the Supabase transaction-pooler URL.
4. Start the API:

   ```bash
   cd server
   npm install
   npm run dev
   ```

5. Copy `client/.env.example` to `client/.env` and set `VITE_API_URL=http://localhost:3000`.
6. Start the client:

   ```bash
   cd client
   npm install
   npm run dev
   ```

Open `http://localhost:5173`.

## Supabase and Vercel deployment

1. Set up a Supabase project in the Singapore region and copy the Transaction pooler URI on port `6543`.
2. Run the PostgreSQL schema and seed data in Supabase.
3. Import lookup data before repair tickets and reset sequences after CSV imports.
4. Deploy `server/` as one Vercel project.
5. Set `DATABASE_URL` and `CLIENT_URL` in the server environment.
6. Deploy `client/` as a second Vercel project.
7. Set `VITE_API_URL` to the deployed API URL before building.
8. Redeploy the server after setting `CLIENT_URL`, and test a deep link such as `/tickets/1`.

Do not commit real Supabase credentials or `.env` files.

## Screenshots

### Hosted ticket list

![PC CARE ticket list](docs/screenshots/list-desktop.png)

### Add/Edit ticket form

![PC CARE ticket form](docs/screenshots/form-desktop.png)

### Ticket detail view

![PC CARE ticket detail](docs/screenshots/detail-desktop.png)

### 360 px mobile layout

![PC CARE mobile ticket list](docs/screenshots/list-mobile.png)

## Individual reflections

Both members must submit their own 200–300-word reflection in Classroom. The reflection must describe what was built, the hardest bug and how it was fixed, what would be done differently, and a percent contribution for each member.

## Security checklist

- Parameterized SQL only.
- Database credentials in environment variables.
- Server validation for create and update.
- Positive whole-number route IDs.
- No raw HTML rendering.
- Generic client-facing errors and detailed server logs.
