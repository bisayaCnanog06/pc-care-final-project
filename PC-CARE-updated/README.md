# PC CARE — Operational Browser Interface

A complete repair-ticket workflow built with HTML, CSS, and JavaScript.
Open `prototype/list.html` directly in a modern browser. Records persist locally
using IndexedDB, so no server, PHP, or installed database is required.

## Project structure

- `prototype/list.html` — persistent repair-ticket list with live totals, search,
  status and priority filters, view/edit actions, and deletion.
- `prototype/form.html` — create, view, and edit Repair Ticket form.
- `prototype/app.js` — IndexedDB storage and all repair-ticket operations.
- `prototype/css/style.css` — shared styles and design tokens.
- `database/schema.sql` and `database/seed.sql` — source-status notes; they are
  intentionally not executable schema or seed scripts.
- `docs/` — brief, CRUD map, design guide, and wireframe notes.
- `docs/03-sitemap.png` and `docs/03-user-flow.png` — project diagrams.

## Schema and sample-data note

The original SQL database was not present in the project folder. The selected
proposal deck documents these `REPAIR_TICKET` fields:
`Ticket_ID`, `Computer_ID`, `Reported_By`, `Date_Reported`, `Problem`,
`Priority`, and `Current_Status`. These are treated as **provisional** until
checked against the authoritative database. The separate 10-table proposal
found nearby uses different ticket columns, so it was not silently merged into
this interface.

Ticket IDs, computer labels, dates, and descriptions displayed in the HTML are
fictional presentation examples, not records copied from the database. Staff
display names were supplied for this interface and are not verified employee
records. The form’s dropdowns use readable computer and staff names while their
option values illustrate the corresponding foreign-key IDs.

Before creating or connecting a database, replace the notes in `database/` with
the actual DDL and approved seed data. No database columns, keys, or
relationships are asserted by this static assignment.

## Features

- Seeded sample tickets on first use
- Persistent create, view, update, and delete operations
- Ticket search and status/priority filters
- Required-field validation and character counting
- Live ticket summary totals
- Browser-local IndexedDB storage
- Interactive Dashboard, Computer Inventory, Staff Management, Maintenance, and Parts Inventory

IndexedDB stores data on the current browser profile. Clearing that browser's
site data removes the tickets. The SQL files remain documentation until an
authoritative MySQL/PostgreSQL schema is supplied.
