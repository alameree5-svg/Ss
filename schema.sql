PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT CHECK(role IN ('admin','staff')) NOT NULL DEFAULT 'staff',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL CHECK(price >= 0),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_id INTEGER,
  employee_id INTEGER,
  sponsor_name TEXT,
  sponsor_phone TEXT,
  sponsor_nationality TEXT,
  sponsor_address TEXT,
  sponsor_id_path TEXT,
  sponsor_passport_path TEXT,
  worker_phone TEXT,
  worker_passport_path TEXT,
  worker_residency_path TEXT,
  contract_start TEXT,
  contract_end TEXT,
  terms_text TEXT,
  price_before_vat REAL NOT NULL DEFAULT 0,
  vat_percent REAL NOT NULL DEFAULT 5,
  tax_number TEXT,
  payment_method TEXT,
  sponsor_signature_path TEXT,
  office_signature_path TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (service_id) REFERENCES services(id),
  FOREIGN KEY (employee_id) REFERENCES employees(id)
);

INSERT OR IGNORE INTO employees (id, name, phone, username, password_hash, role, active) VALUES
  (1, 'Administrator', '', 'admin', '$2a$10$0dTgq2h6i0oTCl7n2T3dF.DG1x9XfKbYv1JcC6W6e6GQnZpKX9b5e', 'admin', 1);

INSERT OR IGNORE INTO services (id, name, price, active) VALUES
  (1, 'توظيف عاملة منزلية', 5000, 1),
  (2, 'تجديد عقد', 800, 1),
  (3, 'تحويل كفالة', 1500, 1);
