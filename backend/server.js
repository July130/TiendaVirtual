// server.js
// Punto de entrada del backend (API REST)

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth.routes');
const productosRoutes = require('./routes/productos.routes');
const clientesRoutes = require('./routes/clientes.routes');
const pedidosRoutes = require('./routes/pedidos.routes');

const app = express();

app.use(cors());              // Permite que el frontend (otro origen/puerto) consuma la API
app.use(express.json());      // Permite leer JSON en req.body

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/pedidos', pedidosRoutes);

// Ruta de prueba
app.get('/api/health', (req, res) => {
    res.json({ estado: 'ok', mensaje: 'API Tienda Virtual funcionando correctamente.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
