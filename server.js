const express = require('express');
const cors = require('cors');
const { pool, initializeDatabase } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Inicializar base de datos
initializeDatabase();

// Endpoint: Registrar Conductor (POST)
app.post('/conductores', async (req, res) => {
  try {
    const { nombre, apellido, licencia, telefono } = req.body;

    // Validar campos requeridos
    if (!nombre || !apellido || !licencia) {
      return res.status(400).json({
        error: 'Los campos nombre, apellido y licencia son requeridos'
      });
    }

    const query = `
      INSERT INTO conductores (nombre, apellido, licencia, telefono)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [nombre, apellido, licencia, telefono || null];

    const result = await pool.query(query, values);
    
    res.status(201).json({
      mensaje: 'Conductor registrado exitosamente',
      conductor: result.rows[0]
    });

  } catch (error) {
    console.error('Error al registrar conductor:', error);
    
    if (error.code === '23505') { // Violación de unique constraint
      return res.status(400).json({
        error: 'Ya existe un conductor con esta licencia'
      });
    }

    res.status(500).json({
      error: 'Error interno del servidor'
    });
  }
});

// Endpoint: Consultar Conductor por Licencia (GET)
app.get('/conductores/:licencia', async (req, res) => {
  try {
    const { licencia } = req.params;

    const query = `
      SELECT id, nombre, apellido, licencia, telefono, fecha_registro
      FROM conductores 
      WHERE licencia = $1
    `;

    const result = await pool.query(query, [licencia]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Conductor no encontrado'
      });
    }

    res.json({
      conductor: result.rows[0]
    });

  } catch (error) {
    console.error('Error al consultar conductor:', error);
    res.status(500).json({
      error: 'Error interno del servidor'
    });
  }
});

// Endpoint: Listar todos los conductores (GET)
app.get('/conductores', async (req, res) => {
  try {
    const query = `
      SELECT id, nombre, apellido, licencia, telefono, fecha_registro
      FROM conductores 
      ORDER BY fecha_registro DESC
    `;

    const result = await pool.query(query);

    res.json({
      total: result.rows.length,
      conductores: result.rows
    });

  } catch (error) {
    console.error('Error al listar conductores:', error);
    res.status(500).json({
      error: 'Error interno del servidor'
    });
  }
});

// Endpoint de salud
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API de Transportista - Servicio activo',
    endpoints: {
      registrarConductor: 'POST /conductores',
      consultarConductor: 'GET /conductores/:licencia',
      listarConductores: 'GET /conductores'
    }
  });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint no encontrado'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en puerto ${PORT}`);
});