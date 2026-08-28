// js/dashboard.js
// Controla la navegación entre módulos, la info del usuario y el modal genérico.
// Los archivos productos.js, clientes.js y pedidos.js usan las funciones abrirModal/cerrarModal de aquí.

// ===== Protección de ruta: si no hay token, al login =====
if (!obtenerToken()) {
    window.location.href = 'index.html';
}

const usuarioActual = obtenerUsuario();

// ===== Pintar info del usuario en la barra lateral =====
document.getElementById('usuarioNombre').textContent = usuarioActual?.nombre || 'Usuario';
document.getElementById('usuarioRol').textContent = usuarioActual?.rol || '—';

// Bandera global usada por productos.js / clientes.js / pedidos.js
// Proceso 3: el rol "vendedor" NO puede eliminar productos, clientes ni pedidos.
const ES_ADMIN = usuarioActual?.rol === 'administrador';

// ===== Logout =====
document.getElementById('btnLogout').addEventListener('click', () => {
    localStorage.clear();
    window.location.href = 'index.html';
});

// ===== Navegación entre módulos =====
const botonesNav = document.querySelectorAll('.nav-btn');
const modulos = document.querySelectorAll('.modulo');

botonesNav.forEach((boton) => {
    boton.addEventListener('click', () => {
        botonesNav.forEach((b) => b.classList.remove('activo'));
        boton.classList.add('activo');

        const moduloId = `modulo-${boton.dataset.modulo}`;
        modulos.forEach((m) => {
            m.classList.toggle('oculto', m.id !== moduloId);
        });
    });
});

// ===== Modal genérico (lo reutilizan los 3 módulos) =====
const modal = document.getElementById('modal');
const modalTitulo = document.getElementById('modalTitulo');
const btnCancelarModal = document.getElementById('btnCancelarModal');

function abrirModal(titulo, camposHtml, onSubmit) {
    modalTitulo.textContent = titulo;

    // Siempre buscamos el form "en vivo" (por si fue reemplazado en una apertura anterior)
    let formActual = document.getElementById('modalForm');
    formActual.innerHTML = camposHtml;

    // Reemplazamos el nodo del form para no acumular listeners de submits anteriores
    const formNuevo = formActual.cloneNode(true);
    formActual.parentNode.replaceChild(formNuevo, formActual);
    formNuevo.addEventListener('submit', onSubmit);

    modal.classList.remove('oculto');
}

function cerrarModal() {
    modal.classList.add('oculto');
}

btnCancelarModal.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrarModal();
});
