// js/api.js
// Aquí concentramos TODA la comunicación con la API REST.
// Los 4 métodos HTTP de la infografía (GET, POST, PUT, DELETE) están explícitos abajo.

const API_URL = 'http://localhost:3000/api';

function obtenerToken() {
    return localStorage.getItem('token');
}

function obtenerUsuario() {
    const data = localStorage.getItem('usuario');
    return data ? JSON.parse(data) : null;
}

function headersConAuth() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${obtenerToken()}`
    };
}

/**
 * apiFetch centraliza el manejo de errores para todas las peticiones.
 * method: 'GET' | 'POST' | 'PUT' | 'DELETE'
 */
async function apiFetch(endpoint, method = 'GET', body = null) {
    const opciones = {
        method,
        headers: headersConAuth()
    };
    if (body) opciones.body = JSON.stringify(body);

    const respuesta = await fetch(`${API_URL}${endpoint}`, opciones);

    // Si el token venció o no es válido, mandamos al usuario de vuelta al login
    if (respuesta.status === 401 || respuesta.status === 403) {
        if (endpoint !== '/auth/login') {
            const data = await respuesta.json().catch(() => ({}));
            // 403 también se usa para "rol sin permiso" (ver permitirRoles en el backend),
            // así que solo redirigimos al login si de verdad es un problema de sesión.
            if (respuesta.status === 401) {
                localStorage.clear();
                window.location.href = 'index.html';
                return;
            }
            throw new Error(data.mensaje || 'No tienes permiso para realizar esta acción.');
        }
    }

    const data = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(data.mensaje || 'Ocurrió un error inesperado.');
    }

    return data;
}

// ---- Atajos explícitos por método HTTP (para que quede clarísimo cuál se usa dónde) ----

// GET -> obtener información, no modifica nada
const apiGet = (endpoint) => apiFetch(endpoint, 'GET');

// POST -> crear un recurso nuevo
const apiPost = (endpoint, body) => apiFetch(endpoint, 'POST', body);

// PUT -> actualizar/reemplazar un recurso existente
const apiPut = (endpoint, body) => apiFetch(endpoint, 'PUT', body);

// DELETE -> eliminar un recurso
const apiDelete = (endpoint) => apiFetch(endpoint, 'DELETE');
