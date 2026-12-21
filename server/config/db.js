
const mysql = require('mysql2');
require('dotenv').config();

let db;

if (process.env.DATABASE_URL) {
  // Remote database connection (Layerbase)
  const databaseUrl = new URL(process.env.DATABASE_URL);

  db = mysql.createConnection({
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
    database: databaseUrl.pathname.slice(1),
    ssl: {},
  });
} else {
  // Local database connection
  db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'luxora_db',
  });
}

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    return;
  }

  console.log('LUXORA Database connected successfully!');
});

module.exports = db;
