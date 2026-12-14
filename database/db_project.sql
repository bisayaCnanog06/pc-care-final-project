-- Reconstructed MySQL export for PC CARE
-- Source: PC_CARE_DDL_Tables.docx plus the approved PC CARE table list.
-- Review these definitions against the group's original MySQL export before submission.

CREATE DATABASE IF NOT EXISTS pc_care;
USE pc_care;

CREATE TABLE laboratory (
  lab_id INT AUTO_INCREMENT PRIMARY KEY,
  lab_name VARCHAR(120) NOT NULL,
  room_number VARCHAR(50),
  description TEXT
) ENGINE=InnoDB;

CREATE TABLE staff (
  staff_id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE parts (
  part_id INT AUTO_INCREMENT PRIMARY KEY,
  part_name VARCHAR(150) NOT NULL,
  description TEXT,
  unit_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  stock_quantity INT NOT NULL DEFAULT 0,
  CONSTRAINT parts_unit_price_check CHECK (unit_price >= 0),
  CONSTRAINT parts_stock_check CHECK (stock_quantity >= 0)
) ENGINE=InnoDB;

CREATE TABLE computer (
  computer_id INT AUTO_INCREMENT PRIMARY KEY,
  lab_id INT NOT NULL,
  asset_tag VARCHAR(80) NOT NULL UNIQUE,
  brand VARCHAR(100),
  model VARCHAR(100),
  computer_condition VARCHAR(30) NOT NULL,
  CONSTRAINT computer_lab_fk FOREIGN KEY (lab_id) REFERENCES laboratory(lab_id),
  CONSTRAINT computer_condition_check CHECK (computer_condition IN ('Working','Needs Repair','Defective'))
) ENGINE=InnoDB;

CREATE TABLE repair_ticket (
  ticket_id INT AUTO_INCREMENT PRIMARY KEY,
  computer_id INT NOT NULL,
  reported_by INT NOT NULL,
  date_reported DATE NOT NULL,
  problem_description TEXT NOT NULL,
  priority VARCHAR(10) NOT NULL,
  current_status VARCHAR(40) NOT NULL DEFAULT 'Open',
  CONSTRAINT ticket_computer_fk FOREIGN KEY (computer_id) REFERENCES computer(computer_id),
  CONSTRAINT ticket_staff_fk FOREIGN KEY (reported_by) REFERENCES staff(staff_id),
  CONSTRAINT ticket_priority_check CHECK (priority IN ('Low','Medium','High')),
  CONSTRAINT ticket_status_check CHECK (current_status IN ('Open','In progress','Waiting for parts','Resolved'))
) ENGINE=InnoDB;

CREATE TABLE repair_assignment (
  assignment_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  staff_id INT NOT NULL,
  assigned_date DATE NOT NULL,
  task_role VARCHAR(100) NOT NULL,
  FOREIGN KEY (ticket_id) REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES staff(staff_id)
) ENGINE=InnoDB;

CREATE TABLE maintenance_schedule (
  schedule_id INT AUTO_INCREMENT PRIMARY KEY,
  computer_id INT NOT NULL,
  staff_id INT NOT NULL,
  due_date DATE NOT NULL,
  maintenance_type VARCHAR(100) NOT NULL,
  schedule_status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  notes TEXT,
  FOREIGN KEY (computer_id) REFERENCES computer(computer_id),
  FOREIGN KEY (staff_id) REFERENCES staff(staff_id),
  CONSTRAINT maintenance_status_check CHECK (schedule_status IN ('Pending','Completed','Cancelled'))
) ENGINE=InnoDB;

CREATE TABLE status_history (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  staff_id INT NOT NULL,
  status VARCHAR(40) NOT NULL,
  update_date DATE NOT NULL,
  notes TEXT,
  FOREIGN KEY (ticket_id) REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES staff(staff_id)
) ENGINE=InnoDB;

CREATE TABLE repair_activity (
  activity_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  staff_id INT NOT NULL,
  activity_date DATE NOT NULL,
  action_description TEXT NOT NULL,
  hours_spent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  FOREIGN KEY (ticket_id) REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES staff(staff_id),
  CONSTRAINT activity_hours_check CHECK (hours_spent >= 0)
) ENGINE=InnoDB;

CREATE TABLE ticket_parts (
  ticket_id INT NOT NULL,
  part_id INT NOT NULL,
  quantity_used INT NOT NULL,
  unit_cost_at_use DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (ticket_id, part_id),
  FOREIGN KEY (ticket_id) REFERENCES repair_ticket(ticket_id) ON DELETE CASCADE,
  FOREIGN KEY (part_id) REFERENCES parts(part_id),
  CONSTRAINT ticket_parts_quantity_check CHECK (quantity_used > 0),
  CONSTRAINT ticket_parts_cost_check CHECK (unit_cost_at_use >= 0)
) ENGINE=InnoDB;
