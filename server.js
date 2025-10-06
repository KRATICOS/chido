// ===============================
//  server.js
// ===============================

const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

// -------------------------------
// Variables de entorno
// -------------------------------
const DB_URL = process.env.DB_URL;
const PORT = process.env.PORT || 5000;

// -------------------------------
// Inicialización de Express
// -------------------------------
const app = express();

// CORS global
app.use(cors({
  origin: '*', // ⚠️ En producción usa tu dominio de frontend
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Middleware para JSON
app.use(express.json());

// -------------------------------
// Crear servidor HTTP y Socket.IO
// -------------------------------
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // ⚠️ Restringir en producción
    methods: ['GET', 'POST'],
  }
});

// -------------------------------
// Conexión de Socket.IO
// -------------------------------
io.on('connection', (socket) => {
  console.log('⚡ Cliente conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('❌ Cliente desconectado:', socket.id);
  });
});

// -------------------------------
// Rutas que usan Socket.IO
// -------------------------------
const notificacionesRoutes = require('./app/routes/notificacionesRoutes')(io);
app.use('/api/notificaciones', notificacionesRoutes);

// Puedes agregar más rutas API normales aquí:
// const usuariosRoutes = require('./app/routes/usuariosRoutes');
// app.use('/api/usuarios', usuariosRoutes);

// -------------------------------
// Conexión a MongoDB y arranque del servidor
// -------------------------------
mongoose.connect(DB_URL)
  .then(() => {
    console.log('✅ Conectado a MongoDB');

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Servidor HTTP + Socket.IO corriendo en http://0.0.0.0:${PORT}`);
      console.log(`🌐 URL pública: https://mdbackend-ys7z.onrender.com`);
    });
  })
  .catch((error) => {
    console.error('❌ Error al conectar a MongoDB:', error);
    process.exit(1);
  });
