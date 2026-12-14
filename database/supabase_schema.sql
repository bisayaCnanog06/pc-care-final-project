-- PC CARE PostgreSQL schema for Supabase

CREATE TABLE laboratory (
  lab_id SERIAL PRIMARY KEY,
  lab_name VARCHAR(120) NOT NULL,
  room_number VARCHAR(50),
  description TEXT
);

CREATE TABLE staff (
  staff_id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE
);

CREATE TABLE parts (
  part_id SERIAL PRIMARY KEY,
  part_name VARCHAR(150) NOT NULL,
  description TEXT,
  unit_price NUMERIC(10,2) NOT NULL DEFAULT 0.00 CHECK (unit_price >= 0),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0)
);

CREATE TABLE computer (
  computer_id SERIAL PRIMARY KEY,
  lab_id INT NOT NULL REFERENCES laboratory(lab_id),
  asset_tag VARCHAR(80) NOT NULL UNIQUE,
  brand VARCHAR(100),
  model VARCHAR(100),
  computer_condition VARCHAR(30) NOT NULL CHECK (computer_condition IN ('Working','Needs Repair','Defective'))
);

CREATE TABLE repair_ticket (
  ticket_id SERIAL PRIMARY KEY,
  computer_id INT NOT NULL REFERENCES computer(computer_id),
  reported_by INT NOT NULL REFERENCES staff(staff_id),
  date_reported DATE NOT NULL DEFAULT CURRENT_DATE,
  problem_description TEXT NOT NULL,
  priority VARCHAR(10) NOT NULL CHECK (priority IN ('Low','Medium','High')),
  current_status VARCHAR(40) NOT NULL DEFAULT 'Open'
    CHECK (current_status IN ('Open','In progress','Waiting for parts','Resolved'))
);

CREATE TABLE repair_assignment (
  assignment_id SERIAL PRIMARY KEY,
  ticket_id INT NOT NULL REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  staff_id INT NOT NULL REFERENCES staff(staff_id),
  assigned_date DATE NOT NULL,
  task_role VARCHAR(100) NOT NULL
);

CREATE TABLE maintenance_schedule (
  schedule_id SERIAL PRIMARY KEY,
  computer_id INT NOT NULL REFERENCES computer(computer_id),
  staff_id INT NOT NULL REFERENCES staff(staff_id),
  due_date DATE NOT NULL,
  maintenance_type VARCHAR(100) NOT NULL,
  schedule_status VARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (schedule_status IN ('Pending','Completed','Cancelled')),
  notes TEXT
);

CREATE TABLE status_history (
  history_id SERIAL PRIMARY KEY,
  ticket_id INT NOT NULL REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  staff_id INT NOT NULL REFERENCES staff(staff_id),
  status VARCHAR(40) NOT NULL,
  update_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT
);

CREATE TABLE repair_activity (
  activity_id SERIAL PRIMARY KEY,
  ticket_id INT NOT NULL REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  staff_id INT NOT NULL REFERENCES staff(staff_id),
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  action_description TEXT NOT NULL,
  hours_spent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (hours_spent >= 0)
);

CREATE TABLE ticket_parts (
  ticket_id INT NOT NULL REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  part_id INT NOT NULL REFERENCES parts(part_id),
  quantity_used INT NOT NULL CHECK (quantity_used > 0),
  unit_cost_at_use NUMERIC(10,2) NOT NULL CHECK (unit_cost_at_use >= 0),
  PRIMARY KEY (ticket_id, part_id)
);
