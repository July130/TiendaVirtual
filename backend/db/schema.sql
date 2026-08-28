-- ============================================
-- Tienda Virtual - Parte #1
-- Esquema de base de datos MySQL
-- ============================================

CREATE DATABASE IF NOT EXISTS tienda_virtual;
USE tienda_virtual;

-- Tabla de usuarios (login / registro / roles)
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('administrador', 'vendedor') NOT NULL DEFAULT 'vendedor',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion VARCHAR(255),
    precio DECIMAL(10,2) NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    categoria VARCHAR(100),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    telefono VARCHAR(30),
    direccion VARCHAR(255),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10,2) NOT NULL DEFAULT 0,
    estado ENUM('pendiente', 'enviado', 'entregado', 'cancelado') DEFAULT 'pendiente',
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
);

-- ============================================
-- Datos de ejemplo (opcional, para pruebas)
-- ============================================

-- Usuario administrador de prueba (password: admin123 -> ya encriptada con bcrypt)
-- La contraseña real se genera al registrar desde la app; estos datos son solo de referencia.

INSERT INTO productos (nombre, descripcion, precio, stock, categoria) VALUES
('Teclado mecánico', 'Teclado mecánico retroiluminado', 120000, 15, 'Tecnología'),
('Mouse inalámbrico', 'Mouse ergonómico inalámbrico', 45000, 30, 'Tecnología'),
('Silla ergonómica', 'Silla de oficina ajustable', 350000, 8, 'Muebles');

INSERT INTO clientes (nombre, email, telefono, direccion) VALUES
('Juan Pérez', 'juan.perez@example.com', '3001234567', 'Cra 45 #12-30, Medellín'),
('Ana Gómez', 'ana.gomez@example.com', '3109876543', 'Calle 10 #5-20, Medellín');
