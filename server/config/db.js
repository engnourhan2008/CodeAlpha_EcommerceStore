
const mysql = require('mysql2');
require('dotenv').config();

let db;

if (process.env.DATABASE_URL) {
  const databaseUrl = new URL(process.env.DATABASE_URL);

  db = mysql.createPool({
    host: databaseUrl.hostname,
    port: Number(databaseUrl.port || 3306),
    user: decodeURIComponent(databaseUrl.username),
    password: decodeURIComponent(databaseUrl.password),
    database: decodeURIComponent(databaseUrl.pathname.slice(1)),

    ssl: {
      rejectUnauthorized: true,
    },

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });
} else {
  db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'luxora_db',

    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });
}

module.exports = db;
