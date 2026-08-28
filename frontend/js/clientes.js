// js/clientes.js
// CRUD del módulo Clientes + buscador + restricción del rol vendedor para eliminar

const tablaClientes = document.getElementById('tablaClientes');
const buscarClientes = document.getElementById('buscarClientes');

async function cargarClientes(textoBusqueda = '') {
    try {
        const query = textoBusqueda ? `?buscar=${encodeURIComponent(textoBusqueda)}` : '';
        const clientes = await apiGet(`/clientes${query}`);
        renderizarClientes(clientes);
    } catch (error) {
        alert(error.message);
    }
}

function renderizarClientes(clientes) {
    tablaClientes.innerHTML = '';

    if (clientes.length === 0) {
        tablaClientes.innerHTML = `<tr><td colspan="6" class="sin-resultados">No se encontraron clientes.</td></tr>`;
        return;
    }

    clientes.forEach((c) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${c.id}</td>
            <td>${c.nombre}</td>
            <td>${c.email || '-'}</td>
            <td>${c.telefono || '-'}</td>
            <td>${c.direccion || '-'}</td>
            <td>
                <button class="btn-icono btn-editar" data-id="${c.id}">Editar</button>
                <button class="btn-icono btn-eliminar ${ES_ADMIN ? '' : 'oculto'}" data-id="${c.id}">Eliminar</button>
            </td>
        `;
        tablaClientes.appendChild(fila);
    });

    tablaClientes.querySelectorAll('.btn-editar').forEach((btn) => {
        btn.addEventListener('click', () => abrirFormularioCliente(btn.dataset.id));
    });

    tablaClientes.querySelectorAll('.btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => eliminarCliente(btn.dataset.id));
    });
}

buscarClientes.addEventListener('input', (e) => cargarClientes(e.target.value));

document.getElementById('btnNuevoCliente').addEventListener('click', () => abrirFormularioCliente());

async function abrirFormularioCliente(id = null) {
    let cliente = { nombre: '', email: '', telefono: '', direccion: '' };

    if (id) {
        try {
            cliente = await apiGet(`/clientes/${id}`);
        } catch (error) {
            return alert(error.message);
        }
    }

    const camposHtml = `
        <label>Nombre</label>
        <input type="text" id="campoNombre" value="${cliente.nombre}" required>

        <label>Email</label>
        <input type="email" id="campoEmail" value="${cliente.email || ''}">

        <label>Teléfono</label>
        <input type="text" id="campoTelefono" value="${cliente.telefono || ''}">

        <label>Dirección</label>
        <input type="text" id="campoDireccion" value="${cliente.direccion || ''}">
    `;

    abrirModal(id ? 'Editar cliente' : 'Nuevo cliente', camposHtml, async (e) => {
        e.preventDefault();
        const datos = {
            nombre: document.getElementById('campoNombre').value.trim(),
            email: document.getElementById('campoEmail').value.trim(),
            telefono: document.getElementById('campoTelefono').value.trim(),
            direccion: document.getElementById('campoDireccion').value.trim()
        };

        try {
            if (id) {
                await apiPut(`/clientes/${id}`, datos);
            } else {
                await apiPost('/clientes', datos);
            }
            cerrarModal();
            cargarClientes(buscarClientes.value);
        } catch (error) {
            alert(error.message);
        }
    });
}

async function eliminarCliente(id) {
    if (!confirm('¿Seguro que deseas eliminar este cliente?')) return;

    try {
        await apiDelete(`/clientes/${id}`);
        cargarClientes(buscarClientes.value);
    } catch (error) {
        alert(error.message);
    }
}

cargarClientes();
