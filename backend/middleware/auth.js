// middleware/auth.js
// Aquí se controla QUIÉN puede entrar (autenticación) y QUÉ puede hacer (autorización por rol).

const jwt = require('jsonwebtoken');
require('dotenv').config();

const SECRET = process.env.JWT_SECRET || 'clave_secreta_tienda_virtual';

/**
 * verificarToken
 * Revisa que la petición traiga un token JWT válido en el header:
 *   Authorization: Bearer <token>
 * Si es válido, guarda los datos del usuario en req.usuario y deja continuar.
 * Si no, corta la petición con 401 (no autenticado).
 */
function verificarToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

    if (!token) {
        return res.status(401).json({ mensaje: 'Acceso denegado. No se envió un token.' });
    }

    jwt.verify(token, SECRET, (err, usuario) => {
        if (err) {
            return res.status(403).json({ mensaje: 'Token inválido o expirado.' });
        }
        req.usuario = usuario; // { id, nombre, email, rol }
        next();
    });
}

/**
 * permitirRoles
 * Middleware "generador": recibe los roles permitidos y devuelve un middleware.
 * Ejemplo de uso: permitirRoles('administrador')
 * Se usa DESPUÉS de verificarToken, porque necesita req.usuario.rol
 */
function permitirRoles(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ mensaje: 'No autenticado.' });
        }
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                mensaje: `Acción no permitida para el rol '${req.usuario.rol}'.`
            });
        }
        next();
    };
}

module.exports = { verificarToken, permitirRoles, SECRET };
