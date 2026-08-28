# 🛒 Tienda Virtual — Parte #1

Proyecto de práctica de **métodos HTTP** (GET, POST, PUT, DELETE) con arquitectura
desacoplada: frontend en HTML/CSS/JavaScript puro y backend en **Node.js + Express**
consumiendo una base de datos **MySQL**.

## 📁 Estructura del proyecto

```
tienda-virtual/
├── backend/
│   ├── config/db.js          -> conexión a MySQL
│   ├── middleware/auth.js    -> verificarToken + permitirRoles
│   ├── routes/
│   │   ├── auth.routes.js       -> Proceso 1: login y registro
│   │   ├── productos.routes.js  -> Proceso 2 y 3: CRUD + buscador + restricción
│   │   ├── clientes.routes.js
│   │   └── pedidos.routes.js
│   ├── db/schema.sql         -> script para crear la base de datos
│   ├── server.js             -> arranque del servidor Express
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── index.html            -> login
    ├── register.html         -> registro
    ├── dashboard.html        -> panel con los 3 módulos
    ├── css/style.css
    └── js/
        ├── api.js            -> fetch centralizado (GET/POST/PUT/DELETE)
        ├── auth.js           -> lógica de login/registro
        ├── dashboard.js      -> navegación, sesión, modal
        ├── productos.js
        ├── clientes.js
        └── pedidos.js
```

## ⚙️ Instalación

### 1. Base de datos
1. Abre tu gestor de MySQL (Workbench, phpMyAdmin, consola, etc.).
2. Ejecuta el script `backend/db/schema.sql`. Esto crea la base de datos
   `tienda_virtual` con las tablas `usuarios`, `productos`, `clientes` y `pedidos`,
   más algunos datos de ejemplo.

   > ⚠️ **Importante (tildes y "ñ"):** si importas el script desde la terminal en
   > vez de Workbench/phpMyAdmin, hazlo así para que los acentos no se dañen:
   > ```bash
   > mysql -u root -p --default-character-set=utf8mb4 < schema.sql
   > ```
   > Workbench y phpMyAdmin ya manejan esto automáticamente, así que si los usas
   > no necesitas hacer nada especial.

### 2. Backend
```bash
cd backend
npm install
copy .env.example .env      # en Windows (o "cp" en Mac/Linux)
```
Edita `.env` con tus datos reales de MySQL (usuario, contraseña, nombre de la BD).

```bash
npm start
```
El servidor queda escuchando en `http://localhost:3000`.

### 3. Frontend
El frontend es HTML/CSS/JS puro, no necesita instalación. Solo ábrelo con la
extensión **Live Server** de VS Code (clic derecho sobre `index.html` →
"Open with Live Server"), o cualquier servidor estático.

> ⚠️ Si abres el `index.html` con doble clic (protocolo `file://`), el navegador
> puede bloquear las peticiones por CORS. Usa siempre Live Server o similar.

### 4. Primer uso
1. Entra a `register.html` y crea un usuario con rol **administrador** (para poder
   probar todo, incluyendo eliminar).
2. Crea un segundo usuario con rol **vendedor** para comprobar la restricción del
   Proceso 3 (no debe poder eliminar productos, clientes ni pedidos).
3. Inicia sesión y explora el dashboard.

## 🔗 Cómo se conecta esto con la infografía "HTTP explicado fácil"

| Acción                  | Método   | Dónde se usa en el proyecto                          |
|--------------------------|----------|-------------------------------------------------------|
| Leer / listar / buscar    | `GET`    | Cargar tablas, buscador de cada módulo                |
| Crear un recurso nuevo    | `POST`   | Registro de usuario, login, "+ Nuevo producto/cliente/pedido" |
| Actualizar un recurso     | `PUT`    | Botón "Editar" en cada módulo                          |
| Eliminar un recurso       | `DELETE` | Botón "Eliminar" (solo visible/permitido para admin)   |

Cada archivo de rutas (`productos.routes.js`, etc.) tiene comentarios explicando
**por qué** se usa cada método en cada endpoint — es justo el punto que pide el
ejercicio ("no respetar el propósito del método" es uno de los errores comunes
de la infografía, así que aquí cada verbo se usa según su propósito real).

## ✅ Cobertura de los 3 procesos del ejercicio

- **Proceso 1 — Login y registro con roles**: `auth.routes.js` + `index.html` /
  `register.html` + `auth.js`. Los roles posibles son `administrador` y `vendedor`,
  y el rol viaja dentro del token JWT.
- **Proceso 2 — CRUD de los módulos del dashboard**: Productos, Clientes y
  Pedidos tienen GET (listar y traer uno), POST (crear), PUT (editar) y DELETE
  (eliminar), tanto en backend como en frontend con modal de formulario.
- **Proceso 3 — Buscador y restricción de rol**: cada módulo tiene un input de
  búsqueda en vivo que filtra por los campos relevantes (`?buscar=` en la API).
  La restricción de rol está en **dos capas**, como debe ser en un proyecto real:
  1. **Frontend**: el botón "Eliminar" se oculta si el usuario logueado no es
     administrador (variable `ES_ADMIN` en `dashboard.js`).
  2. **Backend**: el middleware `permitirRoles('administrador')` en las rutas
     `DELETE` de `productos.routes.js`, `clientes.routes.js` y `pedidos.routes.js`
     responde `403 Forbidden` aunque alguien intente saltarse el frontend (por
     ejemplo, editando el HTML desde la consola del navegador o llamando la API
     directamente con Postman).

## ✅ Este proyecto ya fue probado de extremo a extremo

No es solo código que "se ve bien": se instaló MySQL y Node.js en un entorno
limpio, se importó `schema.sql`, se levantó el backend con `npm start` y se
probaron con peticiones reales:

- Registro e inicio de sesión de un usuario **administrador** y uno **vendedor**
- CRUD completo (GET, POST, PUT, DELETE) de Productos, Clientes y Pedidos
- El buscador de cada módulo (`?buscar=texto`)
- La restricción de rol: el vendedor recibe `403 Forbidden` al intentar
  eliminar productos, clientes o pedidos; el administrador sí puede
- CORS habilitado para que el frontend abierto con Live Server (puerto 5500)
  pueda hablar con el backend (puerto 3000) sin bloqueos del navegador

En el camino se corrigió un bug real de codificación (los acentos y la "ñ" se
guardaban mal) agregando `charset: 'utf8mb4'` a la conexión en `config/db.js`.

## 🧩 Notas para el trabajo en equipo

Si cada integrante del grupo va a encargarse de un proceso distinto, este mismo
proyecto ya trae los tres procesos integrados y funcionando juntos, así que
pueden usarlo como base común y cada quien puede explicar/sustentar la parte
que le tocó (login, CRUD, o buscador + restricción de rol).
