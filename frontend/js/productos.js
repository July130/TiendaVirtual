// js/productos.js
// CRUD del módulo Productos + buscador + restricción del rol vendedor para eliminar

const tablaProductos = document.getElementById('tablaProductos');
const buscarProductos = document.getElementById('buscarProductos');

// GET -> cargar (y opcionalmente filtrar) la lista de productos
async function cargarProductos(textoBusqueda = '') {
    try {
        const query = textoBusqueda ? `?buscar=${encodeURIComponent(textoBusqueda)}` : '';
        const productos = await apiGet(`/productos${query}`);
        renderizarProductos(productos);
    } catch (error) {
        alert(error.message);
    }
}

function renderizarProductos(productos) {
    tablaProductos.innerHTML = '';

    if (productos.length === 0) {
        tablaProductos.innerHTML = `<tr><td colspan="7" class="sin-resultados">No se encontraron productos.</td></tr>`;
        return;
    }

    productos.forEach((p) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${p.id}</td>
            <td>${p.nombre}</td>
            <td>${p.descripcion || '-'}</td>
            <td>$${Number(p.precio).toLocaleString('es-CO')}</td>
            <td>${p.stock}</td>
            <td>${p.categoria || '-'}</td>
            <td>
                <button class="btn-icono btn-editar" data-id="${p.id}">Editar</button>
                <button class="btn-icono btn-eliminar ${ES_ADMIN ? '' : 'oculto'}" data-id="${p.id}">Eliminar</button>
            </td>
        `;
        tablaProductos.appendChild(fila);
    });

    // Botones editar
    tablaProductos.querySelectorAll('.btn-editar').forEach((btn) => {
        btn.addEventListener('click', () => abrirFormularioProducto(btn.dataset.id));
    });

    // Botones eliminar (solo existen/son visibles si ES_ADMIN es true, pero además
    // el backend vuelve a validar el rol por si alguien manipula el HTML desde la consola)
    tablaProductos.querySelectorAll('.btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => eliminarProducto(btn.dataset.id));
    });
}

// Buscador en vivo (Proceso 3)
buscarProductos.addEventListener('input', (e) => {
    cargarProductos(e.target.value);
});

// ===== Crear / Editar (modal) =====
document.getElementById('btnNuevoProducto').addEventListener('click', () => abrirFormularioProducto());

async function abrirFormularioProducto(id = null) {
    let producto = { nombre: '', descripcion: '', precio: '', stock: '', categoria: '' };

    if (id) {
        try {
            producto = await apiGet(`/productos/${id}`);
        } catch (error) {
            return alert(error.message);
        }
    }

    const camposHtml = `
        <label>Nombre</label>
        <input type="text" id="campoNombre" value="${producto.nombre}" required>

        <label>Descripción</label>
        <input type="text" id="campoDescripcion" value="${producto.descripcion || ''}">

        <label>Precio</label>
        <input type="number" id="campoPrecio" value="${producto.precio}" min="0" step="0.01" required>

        <label>Stock</label>
        <input type="number" id="campoStock" value="${producto.stock || 0}" min="0" required>

        <label>Categoría</label>
        <input type="text" id="campoCategoria" value="${producto.categoria || ''}">
    `;

    abrirModal(id ? 'Editar producto' : 'Nuevo producto', camposHtml, async (e) => {
        e.preventDefault();
        const datos = {
            nombre: document.getElementById('campoNombre').value.trim(),
            descripcion: document.getElementById('campoDescripcion').value.trim(),
            precio: parseFloat(document.getElementById('campoPrecio').value),
            stock: parseInt(document.getElementById('campoStock').value, 10),
            categoria: document.getElementById('campoCategoria').value.trim()
        };

        try {
            if (id) {
                // PUT -> actualizar un recurso existente
                await apiPut(`/productos/${id}`, datos);
            } else {
                // POST -> crear un recurso nuevo
                await apiPost('/productos', datos);
            }
            cerrarModal();
            cargarProductos(buscarProductos.value);
        } catch (error) {
            alert(error.message);
        }
    });
}

// ===== Eliminar =====
async function eliminarProducto(id) {
    if (!confirm('¿Seguro que deseas eliminar este producto?')) return;

    try {
        // DELETE -> eliminar el recurso. El backend rechaza esto con 403 si el rol no es administrador.
        await apiDelete(`/productos/${id}`);
        cargarProductos(buscarProductos.value);
    } catch (error) {
        alert(error.message);
    }
}

// Carga inicial
cargarProductos();
