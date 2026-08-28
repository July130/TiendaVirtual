// routes/productos.routes.js
// Proceso 2 (CRUD) + Proceso 3 (buscador y restricción de rol) aplicados al módulo Productos

const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verificarToken, permitirRoles } = require('../middleware/auth');

// Todas las rutas de este módulo requieren estar logueado
router.use(verificarToken);

// GET /api/productos?buscar=texto
// Lee información, no modifica nada -> por eso es GET.
// El buscador funciona con un query param: si "buscar" viene vacío, trae todos los productos.
router.get('/', async (req, res) => {
    try {
        const { buscar } = req.query;
        let query = 'SELECT * FROM productos';
        let params = [];

        if (buscar && buscar.trim() !== '') {
            query += ' WHERE nombre LIKE ? OR categoria LIKE ? OR descripcion LIKE ?';
            const like = `%${buscar}%`;
            params = [like, like, like];
        }

        query += ' ORDER BY id DESC';
        const [filas] = await pool.query(query, params);
        res.json(filas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener productos.' });
    }
});

// GET /api/productos/:id -> traer un solo producto (útil para el formulario de edición)
router.get('/:id', async (req, res) => {
    try {
        const [filas] = await pool.query('SELECT * FROM productos WHERE id = ?', [req.params.id]);
        if (filas.length === 0) return res.status(404).json({ mensaje: 'Producto no encontrado.' });
        res.json(filas[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener el producto.' });
    }
});

// POST /api/productos -> crear un producto nuevo (admin y vendedor pueden crear)
router.post('/', async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock, categoria } = req.body;
        if (!nombre || precio === undefined) {
            return res.status(400).json({ mensaje: 'Nombre y precio son obligatorios.' });
        }
        const [resultado] = await pool.query(
            'INSERT INTO productos (nombre, descripcion, precio, stock, categoria) VALUES (?, ?, ?, ?, ?)',
            [nombre, descripcion || '', precio, stock || 0, categoria || '']
        );
        res.status(201).json({ mensaje: 'Producto creado.', id: resultado.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al crear el producto.' });
    }
});

// PUT /api/productos/:id -> reemplaza/actualiza el producto completo (admin y vendedor pueden editar)
router.put('/:id', async (req, res) => {
    try {
        const { nombre, descripcion, precio, stock, categoria } = req.body;
        const [resultado] = await pool.query(
            'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ? WHERE id = ?',
            [nombre, descripcion, precio, stock, categoria, req.params.id]
        );
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Producto no encontrado.' });
        res.json({ mensaje: 'Producto actualizado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al actualizar el producto.' });
    }
});

// DELETE /api/productos/:id -> SOLO administrador puede eliminar (Proceso 3: restricción de rol)
router.delete('/:id', permitirRoles('administrador'), async (req, res) => {
    try {
        const [resultado] = await pool.query('DELETE FROM productos WHERE id = ?', [req.params.id]);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: 'Producto no encontrado.' });
        res.json({ mensaje: 'Producto eliminado.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al eliminar el producto.' });
    }
});

module.exports = router;
