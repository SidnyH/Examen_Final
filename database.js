const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Crear tabla si no existe
const createTableQuery = `
CREATE TABLE IF NOT EXISTS conductores (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  licencia VARCHAR(50) UNIQUE NOT NULL,
  telefono VARCHAR(20),
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

async function initializeDatabase() {
  try {
    await pool.query(createTableQuery);
    console.log('Tabla conductores verificada/creada correctamente');
  } catch (error) {
    console.error('Error al crear la tabla:', error);
  }
}

module.exports = {
  pool,
  initializeDatabase
};