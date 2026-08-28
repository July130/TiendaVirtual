// config/db.js
// Configuración de la conexión a MySQL usando un "pool" de conexiones.
// Un pool reutiliza conexiones en lugar de abrir una nueva por cada consulta.

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'tienda_virtual',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4' // evita que tildes y "ñ" se guarden/lean mal (mojibake)
});

module.exports = pool;
