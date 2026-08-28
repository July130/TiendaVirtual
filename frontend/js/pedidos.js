// js/pedidos.js
// CRUD del módulo Pedidos + buscador + restricción del rol vendedor para eliminar

const tablaPedidos = document.getElementById('tablaPedidos');
const buscarPedidos = document.getElementById('buscarPedidos');

async function cargarPedidos(textoBusqueda = '') {
    try {
        const query = textoBusqueda ? `?buscar=${encodeURIComponent(textoBusqueda)}` : '';
        const pedidos = await apiGet(`/pedidos${query}`);
        renderizarPedidos(pedidos);
    } catch (error) {
        alert(error.message);
    }
}

function renderizarPedidos(pedidos) {
    tablaPedidos.innerHTML = '';

    if (pedidos.length === 0) {
        tablaPedidos.innerHTML = `<tr><td colspan="6" class="sin-resultados">No se encontraron pedidos.</td></tr>`;
        return;
    }

    pedidos.forEach((p) => {
        const fecha = new Date(p.fecha).toLocaleDateString('es-CO');
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${p.id}</td>
            <td>${p.cliente_nombre}</td>
            <td>${fecha}</td>
            <td>$${Number(p.total).toLocaleString('es-CO')}</td>
            <td>${p.estado}</td>
            <td>
                <button class="btn-icono btn-editar" data-id="${p.id}">Editar</button>
                <button class="btn-icono btn-eliminar ${ES_ADMIN ? '' : 'oculto'}" data-id="${p.id}">Eliminar</button>
            </td>
        `;
        tablaPedidos.appendChild(fila);
    });

    tablaPedidos.querySelectorAll('.btn-editar').forEach((btn) => {
        btn.addEventListener('click', () => abrirFormularioPedido(btn.dataset.id));
    });

    tablaPedidos.querySelectorAll('.btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => eliminarPedido(btn.dataset.id));
    });
}

buscarPedidos.addEventListener('input', (e) => cargarPedidos(e.target.value));

document.getElementById('btnNuevoPedido').addEventListener('click', () => abrirFormularioPedido());

async function abrirFormularioPedido(id = null) {
    let pedido = { cliente_id: '', total: '', estado: 'pendiente' };

    if (id) {
        try {
            pedido = await apiGet(`/pedidos/${id}`);
        } catch (error) {
            return alert(error.message);
        }
    }

    // Traemos la lista de clientes para armar el <select>
    let clientes = [];
    try {
        clientes = await apiGet('/clientes');
    } catch (error) {
        return alert('No se pudieron cargar los clientes: ' + error.message);
    }

    const opcionesClientes = clientes.map((c) =>
        `<option value="${c.id}" ${Number(pedido.cliente_id) === c.id ? 'selected' : ''}>${c.nombre}</option>`
    ).join('');

    const camposHtml = `
        <label>Cliente</label>
        <select id="campoCliente" required>
            <option value="">-- Selecciona un cliente --</option>
            ${opcionesClientes}
        </select>

        <label>Total</label>
        <input type="number" id="campoTotal" value="${pedido.total}" min="0" step="0.01" required>

        <label>Estado</label>
        <select id="campoEstado">
            <option value="pendiente" ${pedido.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
            <option value="enviado" ${pedido.estado === 'enviado' ? 'selected' : ''}>Enviado</option>
            <option value="entregado" ${pedido.estado === 'entregado' ? 'selected' : ''}>Entregado</option>
            <option value="cancelado" ${pedido.estado === 'cancelado' ? 'selected' : ''}>Cancelado</option>
        </select>
    `;

    abrirModal(id ? 'Editar pedido' : 'Nuevo pedido', camposHtml, async (e) => {
        e.preventDefault();
        const datos = {
            cliente_id: parseInt(document.getElementById('campoCliente').value, 10),
            total: parseFloat(document.getElementById('campoTotal').value),
            estado: document.getElementById('campoEstado').value
        };

        try {
            if (id) {
                await apiPut(`/pedidos/${id}`, datos);
            } else {
                await apiPost('/pedidos', datos);
            }
            cerrarModal();
            cargarPedidos(buscarPedidos.value);
        } catch (error) {
            alert(error.message);
        }
    });
}

async function eliminarPedido(id) {
    if (!confirm('¿Seguro que deseas eliminar este pedido?')) return;

    try {
        await apiDelete(`/pedidos/${id}`);
        cargarPedidos(buscarPedidos.value);
    } catch (error) {
        alert(error.message);
    }
}

cargarPedidos();
