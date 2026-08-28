// routes/clientes.routes.js
// Mismo patrón que productos: CRUD + buscador + DELETE restringido a administrador

const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verificarToken, permitirRoles } = require('../middleware/auth');

router.use(verificarToken);

// GET /api/clientes?buscar=texto
router.get('/', async (req, res) => {
    try {
        const { buscar } = req.query;
        let query = 'SELECT * FROM clientes';
        let params = [];

        if (buscar && buscar.trim() !== '') {
            query += ' WHERE nombre LIKE ? OR email LIKE ? OR telefono LIKE ?';
            const like = `%${buscar}%`;
            params = [like, like, like];
        }

        query += ' ORDER BY id DESC';
        const [filas] = await pool.query(query, params);
        res.json(filas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener clientes.' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [filas] = await pool.query('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
        if (filas.length === 0) return res.status(404).json({ mensaje: 'Cliente no encontrado.' });
        res.json(filas[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener el cliente.' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { nombre, email, telefono, direccion } = req.body;
        if (!nombre) return res.status(400).json({ mensaje: 'El nombre es obligatorio.' });

        const [resultado] = await pool.query(
            'INSERT INTO clientes (nombre, email, telefono, direccion) VALUES (?, ?, ?, ?)',
            [nombre, email || '', telefono || '', direccion || '']
        );
        res.status(201).json({ mensaje: 'Cliente creado.', id: resultado.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al crear el cliente.' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { nombre, email, telefono, direccion } = req.body;
        const [resultado] = await pool.query(
            'UPDATE clientes SET nombre = ?, email = ?, telefono = ?, direccion = ? WHERE id = ?',
            [nombre, email, telefono, direccion, req.params.id]
        );
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Cliente no encontrado.' });
        res.json({ mensaje: 'Cliente actualizado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al actualizar el cliente.' });
    }
});

// DELETE -> solo administrador (Proceso 3)
router.delete('/:id', permitirRoles('administrador'), async (req, res) => {
    try {
        const [resultado] = await pool.query('DELETE FROM clientes WHERE id = ?', [req.params.id]);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Cliente no encontrado.' });
        res.json({ mensaje: 'Cliente eliminado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al eliminar el cliente.' });
    }
});

module.exports = router;
