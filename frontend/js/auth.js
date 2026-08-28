// js/auth.js
// Proceso 1: Login y registro de usuarios (roles: administrador / vendedor)

// Si el usuario ya tiene sesión iniciada y entra a index.html, lo mandamos directo al dashboard
if (document.getElementById('formLogin') && obtenerToken()) {
    window.location.href = 'dashboard.html';
}

// ===== LOGIN =====
const formLogin = document.getElementById('formLogin');
if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
        e.preventDefault();
        const mensajeError = document.getElementById('mensajeError');
        mensajeError.textContent = '';

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        try {
            // POST porque enviamos credenciales en el body, nunca deben ir en la URL
            const data = await apiPost('/auth/login', { email, password });

            localStorage.setItem('token', data.token);
            localStorage.setItem('usuario', JSON.stringify(data.usuario));

            window.location.href = 'dashboard.html';
        } catch (error) {
            mensajeError.textContent = error.message;
        }
    });
}

// ===== REGISTRO =====
const formRegistro = document.getElementById('formRegistro');
if (formRegistro) {
    formRegistro.addEventListener('submit', async (e) => {
        e.preventDefault();
        const mensajeError = document.getElementById('mensajeError');
        const mensajeExito = document.getElementById('mensajeExito');
        mensajeError.textContent = '';
        mensajeExito.textContent = '';

        const nombre = document.getElementById('nombre').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rol = document.getElementById('rol').value;

        try {
            // POST porque estamos creando un recurso nuevo (un usuario)
            await apiPost('/auth/registro', { nombre, email, password, rol });

            mensajeExito.textContent = '¡Cuenta creada! Redirigiendo al login...';
            setTimeout(() => window.location.href = 'index.html', 1500);
        } catch (error) {
            mensajeError.textContent = error.message;
        }
    });
}
