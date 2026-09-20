import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.db');
const verboseSqlite = sqlite3.verbose();

const db = new verboseSqlite.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open SQLite database:', err.message);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Initialize contact_messages table
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      inquiry_type TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating contact_messages table:', err.message);
    } else {
      console.log('Database table "contact_messages" ready.');
    }
  });
});

/**
 * Save contact message to database
 */
export function saveContactMessage({ name, email, phone, inquiry_type, message }) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO contact_messages (name, email, phone, inquiry_type, message)
      VALUES (?, ?, ?, ?, ?)
    `;
    const params = [name, email, phone || null, inquiry_type, message];

    db.run(sql, params, function (err) {
      if (err) {
        console.error('Database INSERT error:', err.message);
        return reject(err);
      }
      resolve({ id: this.lastID });
    });
  });
}

/**
 * Retrieve all contact messages for admin view
 */
export function getAllContactMessages() {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM contact_messages ORDER BY created_at DESC`;
    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error('Database SELECT error:', err.message);
        return reject(err);
      }
      resolve(rows);
    });
  });
}

export default db;
