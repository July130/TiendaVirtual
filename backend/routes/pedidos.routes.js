// routes/pedidos.routes.js
// Mismo patrón: CRUD + buscador (por nombre de cliente o estado) + DELETE restringido a administrador

const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verificarToken, permitirRoles } = require('../middleware/auth');

router.use(verificarToken);

// GET /api/pedidos?buscar=texto
// Se hace un JOIN con clientes para poder buscar/mostrar el nombre del cliente, no solo su id.
router.get('/', async (req, res) => {
    try {
        const { buscar } = req.query;
        let query = `
            SELECT p.id, p.fecha, p.total, p.estado, p.cliente_id, c.nombre AS cliente_nombre
            FROM pedidos p
            INNER JOIN clientes c ON p.cliente_id = c.id
        `;
        let params = [];

        if (buscar && buscar.trim() !== '') {
            query += ' WHERE c.nombre LIKE ? OR p.estado LIKE ?';
            const like = `%${buscar}%`;
            params = [like, like];
        }

        query += ' ORDER BY p.id DESC';
        const [filas] = await pool.query(query, params);
        res.json(filas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener pedidos.' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const [filas] = await pool.query('SELECT * FROM pedidos WHERE id = ?', [req.params.id]);
        if (filas.length === 0) return res.status(404).json({ mensaje: 'Pedido no encontrado.' });
        res.json(filas[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener el pedido.' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { cliente_id, total, estado } = req.body;
        if (!cliente_id) return res.status(400).json({ mensaje: 'El cliente es obligatorio.' });

        const [resultado] = await pool.query(
            'INSERT INTO pedidos (cliente_id, total, estado) VALUES (?, ?, ?)',
            [cliente_id, total || 0, estado || 'pendiente']
        );
        res.status(201).json({ mensaje: 'Pedido creado.', id: resultado.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al crear el pedido.' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { cliente_id, total, estado } = req.body;
        const [resultado] = await pool.query(
            'UPDATE pedidos SET cliente_id = ?, total = ?, estado = ? WHERE id = ?',
            [cliente_id, total, estado, req.params.id]
        );
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Pedido no encontrado.' });
        res.json({ mensaje: 'Pedido actualizado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al actualizar el pedido.' });
    }
});

// DELETE -> solo administrador (Proceso 3)
router.delete('/:id', permitirRoles('administrador'), async (req, res) => {
    try {
        const [resultado] = await pool.query('DELETE FROM pedidos WHERE id = ?', [req.params.id]);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Pedido no encontrado.' });
        res.json({ mensaje: 'Pedido eliminado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al eliminar el pedido.' });
    }
});

module.exports = router;
