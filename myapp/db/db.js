const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'myapp_db',
  password: 'lubaba', 
  port: 5432,
});

pool.connect()
  .then(() => console.log('Database connected'))
  .catch(err => console.log('DB connection error:', err));

module.exports = pool;