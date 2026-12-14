-- Seed data for the reconstructed PC CARE database.
-- Run these statements after database/supabase_schema.sql.

INSERT INTO laboratory (lab_name, room_number, description) VALUES
  ('Laboratory A', 'Room 201', 'General computer laboratory'),
  ('Laboratory B', 'Room 202', 'Programming laboratory'),
  ('Laboratory C', 'Room 203', 'Multimedia laboratory');

INSERT INTO staff (full_name, role, email) VALUES
  ('Jaymar Gonzaga', 'Lab Coordinator', 'jaymar.gonzaga@example.com'),
  ('Mark Dañez', 'Technician', 'mark.danez@example.com'),
  ('Kurt Cobain', 'Technician', 'kurt.cobain@example.com');

INSERT INTO parts (part_name, description, unit_price, stock_quantity) VALUES
  ('DDR4 8GB RAM', 'Desktop memory module', 1450.00, 12),
  ('SSD 256GB', '2.5 inch solid-state drive', 2450.00, 5),
  ('Power supply 500W', 'Standard ATX power supply', 2200.00, 3);

INSERT INTO computer (lab_id, asset_tag, brand, model, computer_condition) VALUES
  (1, 'LAB-A-014', 'Acer', 'Veriton M4', 'Working'),
  (2, 'LAB-B-006', 'Dell', 'OptiPlex 3080', 'Working'),
  (1, 'LAB-A-009', 'HP', 'ProDesk 400 G6', 'Needs Repair'),
  (3, 'LAB-C-021', 'Lenovo', 'ThinkCentre M720', 'Working'),
  (2, 'LAB-B-012', 'Acer', 'Veriton X5', 'Needs Repair');

INSERT INTO repair_ticket (computer_id, reported_by, date_reported, problem_description, priority, current_status) VALUES
  (1, 1, '2026-11-19', 'Computer will not boot past the BIOS screen.', 'High', 'Open'),
  (2, 2, '2026-11-18', 'Monitor flickers when the desktop is opened.', 'Medium', 'In progress'),
  (3, 3, '2026-11-17', 'Ethernet adapter intermittently loses network access.', 'Low', 'Waiting for parts'),
  (4, 1, '2026-11-15', 'Operating system failed to start after a power outage.', 'Medium', 'Resolved'),
  (5, 1, '2026-11-14', 'Power button is unresponsive and fan is loud.', 'High', 'In progress'),
  (1, 2, '2026-11-13', 'Installed applications close unexpectedly.', 'Medium', 'Open'),
  (2, 3, '2026-11-12', 'Keyboard keys do not respond consistently.', 'Medium', 'Resolved'),
  (3, 1, '2026-11-10', 'No audio output from the headphone port.', 'Low', 'Open'),
  (4, 2, '2026-11-09', 'Windows update repeatedly fails to complete.', 'Medium', 'In progress'),
  (5, 3, '2026-11-08', 'Computer freezes during opening of large documents.', 'High', 'Waiting for parts'),
  (1, 1, '2026-11-07', 'USB ports on the rear panel are not detected.', 'Medium', 'Resolved'),
  (2, 2, '2026-11-06', 'System clock resets after shutdown.', 'Low', 'Resolved'),
  (3, 3, '2026-11-05', 'Fan produces an unusual grinding noise.', 'High', 'In progress'),
  (4, 1, '2026-11-04', 'Monitor display is stretched and blurry.', 'Low', 'Open'),
  (5, 2, '2026-11-03', 'Computer restarts without warning under load.', 'High', 'Waiting for parts'),
  (2, 3, '2026-11-02', 'Operating system login is unusually slow.', 'Medium', 'Resolved');
