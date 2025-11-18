require('dotenv').config();
const { Sequelize } = require('sequelize');

// Use standard environment variable names. Prefer DB_PASSWORD over DB_PASS.
const host = process.env.DB_HOST || '127.0.0.1';
const port = process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306;
const username = process.env.DB_USER || 'root';
const password = process.env.DB_PASSWORD || process.env.DB_PASS || '';
const database = process.env.DB_NAME || 'app_fidelizacion';
const dialect = process.env.DB_DIALECT || 'mysql';

const sequelize = new Sequelize(database, username, password, {
  host,
  port,
  dialect,
  logging: false,
  define: { timestamps: false },
});

module.exports = { sequelize };
