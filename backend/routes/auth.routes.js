// routes/auth.routes.js
// Proceso 1: Login y registro de usuarios (roles: administrador / vendedor)

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { SECRET } = require('../middleware/auth');

// POST /api/auth/registro
// Crea un nuevo usuario. HTTP method POST porque estamos creando un recurso nuevo.
router.post('/registro', async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({ mensaje: 'Nombre, email y password son obligatorios.' });
        }

        const rolFinal = (rol === 'administrador') ? 'administrador' : 'vendedor';

        const [existentes] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existentes.length > 0) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email.' });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [resultado] = await pool.query(
            'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, passwordHash, rolFinal]
        );

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente.',
            usuario: { id: resultado.insertId, nombre, email, rol: rolFinal }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error en el servidor al registrar usuario.' });
    }
});

// POST /api/auth/login
// No crea nada nuevo, pero se usa POST porque enviamos credenciales sensibles en el body
// (GET no debería usarse aquí: los datos irían en la URL y quedarían expuestos/logueados).
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ mensaje: 'Email y password son obligatorios.' });
        }

        const [filas] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        if (filas.length === 0) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas.' });
        }

        const usuario = filas[0];
        const passwordValido = await bcrypt.compare(password, usuario.password);
        if (!passwordValido) {
            return res.status(401).json({ mensaje: 'Credenciales inválidas.' });
        }

        const token = jwt.sign(
            { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol },
            SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            mensaje: 'Login exitoso.',
            token,
            usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error en el servidor al iniciar sesión.' });
    }
});

module.exports = router;
