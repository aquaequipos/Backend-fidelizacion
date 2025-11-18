require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

// Configurar Socket.IO con CORS
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Hacer io accesible globalmente
global.io = io;

// Socket.IO eventos
io.on('connection', (socket) => {
  console.log('✅ Cliente conectado:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('❌ Cliente desconectado:', socket.id);
  });
});

// CORS options (puedes ajustar orígenes en .env)
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (ajusta si tu carpeta storage está en otra ruta)
app.use('/storage', express.static(path.join(__dirname, 'src', 'storage')));

// Cargar la conexión y relaciones (asegura que src/config/database.js exporte { sequelize })
try {
  // require the sequelize instance so it initializes once
  const { sequelize } = require('./src/config/database');
  // cargar las relaciones entre modelos
  require('./src/models/relaciones');

  // intentar autenticar la conexión y avisar en logs
  (async () => {
    try {
      await sequelize.authenticate();
      console.log('✔️  Conexión a la base de datos establecida.');
    } catch (err) {
      console.warn('⚠️  No se pudo conectar a la base de datos:', err.message);
    }
  })();
} catch (err) {
  console.warn('⚠️  No se pudo inicializar la base de datos (dependencias o archivos faltantes):', err.message);
}

// Montar rutas (usa el index dinámico en src/routes)
app.use('/api', require('./src/routes'));

const PORT = parseInt(process.env.PORT, 10) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`Servidor corriendo:`);
  console.log(`  ➜ Local:   http://localhost:${PORT}`);
  console.log(`  ➜ Red:     http://${HOST}:${PORT}`);
  console.log(`  ➜ WebSocket listo 🚀`);
});
