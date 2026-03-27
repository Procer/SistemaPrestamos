-- 1. CREACIÓN DE LA BASE DE DATOS
CREATE DATABASE IF NOT EXISTS sistema_gestion_prestamos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sistema_gestion_prestamos;

-- 2. SEGURIDAD Y USUARIOS
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'operador') DEFAULT 'operador',
    ultimo_ingreso DATETIME NULL,
    estado TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

-- 3. AUDITORÍA (LOGS DE ACTIVIDAD)
CREATE TABLE IF NOT EXISTS auditoria (
    id_log INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    accion ENUM('LOGIN', 'INSERT', 'UPDATE', 'DELETE', 'CANCELACION') NOT NULL,
    tabla_afectada VARCHAR(50) NOT NULL,
    id_registro_afectado INT NULL,
    detalles_cambio TEXT,
    ip_origen VARCHAR(45),
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. CLIENTES / DEUDORES
CREATE TABLE IF NOT EXISTS clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    dni VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    telefono VARCHAR(50),
    email VARCHAR(100),
    domicilio TEXT,
    fecha_alta TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. PRÉSTAMOS
CREATE TABLE IF NOT EXISTS prestamos (
    id_prestamo INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    monto_capital DECIMAL(15, 2) NOT NULL,
    tasa_interes_mensual DECIMAL(5, 2) NOT NULL,
    cantidad_cuotas INT NOT NULL,
    monto_total_con_interes DECIMAL(15, 2) NOT NULL,
    destino_fondos VARCHAR(255),
    fecha_inicio DATE NOT NULL,
    estado ENUM('activo', 'finalizado', 'mora', 'judicial', 'cancelado') DEFAULT 'activo',
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente)
) ENGINE=InnoDB;

-- 6. CUOTAS
CREATE TABLE IF NOT EXISTS cuotas (
    id_cuota INT AUTO_INCREMENT PRIMARY KEY,
    id_prestamo INT NOT NULL,
    nro_cuota INT NOT NULL,
    monto_cuota DECIMAL(15, 2) NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    fecha_pago DATETIME NULL,
    monto_pagado DECIMAL(15, 2) DEFAULT 0.00,
    estado_cuota ENUM('pendiente', 'pagado', 'parcial', 'vencido') DEFAULT 'pendiente',
    FOREIGN KEY (id_prestamo) REFERENCES prestamos(id_prestamo) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. GESTIÓN DE VEHÍCULOS
CREATE TABLE IF NOT EXISTS vehiculos (
    id_vehiculo INT AUTO_INCREMENT PRIMARY KEY,
    patente VARCHAR(15) UNIQUE NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    anio INT,
    vencimiento_seguro DATE,
    proximo_service_km INT,
    estado_unidad ENUM('operativo', 'taller', 'siniestro', 'fuera_servicio') DEFAULT 'operativo'
) ENGINE=InnoDB;

-- 8. OPERACIONES DIDI / RECAUDACIÓN
CREATE TABLE IF NOT EXISTS operaciones_didi (
    id_operacion INT AUTO_INCREMENT PRIMARY KEY,
    id_vehiculo INT NOT NULL,
    id_chofer INT NOT NULL,
    fecha_rendicion DATE NOT NULL,
    recaudacion_bruta DECIMAL(15, 2) NOT NULL,
    comision_plataforma DECIMAL(15, 2) DEFAULT 0.00,
    gastos_combustible DECIMAL(15, 2) DEFAULT 0.00,
    gastos_mantenimiento DECIMAL(15, 2) DEFAULT 0.00,
    ganancia_neta_unidad DECIMAL(15, 2) NOT NULL,
    FOREIGN KEY (id_vehiculo) REFERENCES vehiculos(id_vehiculo),
    FOREIGN KEY (id_chofer) REFERENCES clientes(id_cliente)
) ENGINE=InnoDB;

-- 9. RECUPERO DE CARTERA
CREATE TABLE IF NOT EXISTS recupero_cartera (
    id_recupero INT AUTO_INCREMENT PRIMARY KEY,
    id_prestamo INT NOT NULL,
    monto_original_deuda DECIMAL(15, 2) NOT NULL,
    saldo_pendiente_actual DECIMAL(15, 2) NOT NULL,
    fecha_pase_a_recupero TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    observaciones_gestion TEXT,
    FOREIGN KEY (id_prestamo) REFERENCES prestamos(id_prestamo)
) ENGINE=InnoDB;

-- 10. INSERCIÓN DE DATOS INICIALES
-- Password por defecto: admin123
INSERT INTO usuarios (nombre_completo, username, password_hash, rol) 
VALUES ('Administrador Sistema', 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');
