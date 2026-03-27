1\. Definición de Funcionalidades

El sistema se define como una Plataforma de Gestión de Microcréditos y Activos Automotrices.



Módulo de Gestión de Préstamos (Core)

ABM de Clientes: Registro de deudores con historial crediticio interno.



Motor de Amortización: Cálculo automático de cuotas (Francés o Directo) basado en el capital, tasa y plazo.



Gestión de Cobranzas: Registro de pagos parciales o totales con actualización de saldo en tiempo real.



Panel de Alertas: Notificaciones de vencimientos próximos y mora tardía.



Módulo de Recupero (Mora)

Seguimiento de Incobrables: Clasificación de deuda (Pato a recuperar) con registro de gestiones de cobro (llamadas, acuerdos).



Refinanciación: Herramienta para reestructurar deudas existentes generando nuevos planes de pago.



Módulo de Activos (Autos DiDi)

Gestión de Unidades: Ficha técnica de cada vehículo (Patente, Modelo, Seguro).



Liquidación de Choferes: Cálculo de recaudación neta restando gastos operativos y comisión del administrador.



Control de Gastos: Registro de mantenimientos preventivos y correctivos vinculados a cada unidad.



Módulo de Business Intelligence (Ganancias)

Reportes de Rentabilidad: Visualización de ROI (Retorno de Inversión) mensual y anual.



Proyección de Cashflow: Estimación de ingresos futuros basados en las cuotas activas.



2\. Alcances (Lo que el sistema cubrirá)

Centralización de Datos: Eliminar la dispersión de información entre múltiples pestañas de Excel.



Multi-Usuario: Acceso controlado por roles (Administrador, Cobrador, Socio).



Trazabilidad: Auditoría de quién modificó un pago o aprobó un préstamo y cuándo.



Consistencia Lógica: Evitar errores humanos en fórmulas de Excel; el sistema validará que no se cobren cuotas de más o que no existan montos negativos.



3\. Limitaciones (Lo que el sistema NO hará inicialmente)

Integración Bancaria Automática: El sistema no "lee" tu homebanking para marcar pagos; la carga de ingresos sigue siendo manual (o vía importación de extractos).



Evaluación de Riesgo Externo: No se conectará automáticamente con Veraz o Nosis (salvo que se desarrolle una API específica).



Gestión Legal: El sistema llega hasta la mora prejudicial; no incluye un módulo de seguimiento de juicios legales complejos.



Contabilidad Fiscal: No reemplaza un software contable (como Bejerman o Tango) para la presentación de impuestos ante AFIP, se centra estrictamente en la gestión operativa financiera.





\-- 1. CREACIÓN DE LA BASE DE DATOS

CREATE DATABASE IF NOT EXISTS sistema\_gestion\_prestamos CHARACTER SET utf8mb4 COLLATE utf8mb4\_unicode\_ci;

USE sistema\_gestion\_prestamos;



\-- 2. SEGURIDAD Y USUARIOS

CREATE TABLE IF NOT EXISTS usuarios (

&#x20;   id\_usuario INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   nombre\_completo VARCHAR(100) NOT NULL,

&#x20;   username VARCHAR(50) UNIQUE NOT NULL,

&#x20;   password\_hash VARCHAR(255) NOT NULL,

&#x20;   rol ENUM('admin', 'operador') DEFAULT 'operador',

&#x20;   ultimo\_ingreso DATETIME NULL,

&#x20;   estado TINYINT(1) DEFAULT 1

) ENGINE=InnoDB;



\-- 3. AUDITORÍA (LOGS DE ACTIVIDAD)

\-- Registra quién hizo qué, en qué tabla y cuándo.

CREATE TABLE IF NOT EXISTS auditoria (

&#x20;   id\_log INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   id\_usuario INT NOT NULL,

&#x20;   accion ENUM('LOGIN', 'INSERT', 'UPDATE', 'DELETE', 'CANCELACION') NOT NULL,

&#x20;   tabla\_afectada VARCHAR(50) NOT NULL,

&#x20;   id\_registro\_afectado INT NULL,

&#x20;   detalles\_cambio TEXT, -- Aquí guardaremos el "Antes" y "Después" o descripción del movimiento

&#x20;   ip\_origen VARCHAR(45),

&#x20;   fecha\_hora TIMESTAMP DEFAULT CURRENT\_TIMESTAMP,

&#x20;   FOREIGN KEY (id\_usuario) REFERENCES usuarios(id\_usuario) ON DELETE CASCADE

) ENGINE=InnoDB;



\-- 4. CLIENTES / DEUDORES

CREATE TABLE IF NOT EXISTS clientes (

&#x20;   id\_cliente INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   dni VARCHAR(20) UNIQUE NOT NULL,

&#x20;   nombre VARCHAR(100) NOT NULL,

&#x20;   apellido VARCHAR(100) NOT NULL,

&#x20;   telefono VARCHAR(50),

&#x20;   email VARCHAR(100),

&#x20;   domicilio TEXT,

&#x20;   fecha\_alta TIMESTAMP DEFAULT CURRENT\_TIMESTAMP

) ENGINE=InnoDB;



\-- 5. PRÉSTAMOS (Basado en pestaña PRESTAMOS y GANANCIAS)

CREATE TABLE IF NOT EXISTS prestamos (

&#x20;   id\_prestamo INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   id\_cliente INT NOT NULL,

&#x20;   monto\_capital DECIMAL(15, 2) NOT NULL, -- Lo que se entregó

&#x20;   tasa\_interes\_mensual DECIMAL(5, 2) NOT NULL,

&#x20;   cantidad\_cuotas INT NOT NULL,

&#x20;   monto\_total\_con\_interes DECIMAL(15, 2) NOT NULL, -- Capital + Ganancia

&#x20;   destino\_fondos VARCHAR(255), -- Ej: Capital de trabajo, Inversión, etc.

&#x20;   fecha\_inicio DATE NOT NULL,

&#x20;   estado ENUM('activo', 'finalizado', 'mora', 'judicial', 'cancelado') DEFAULT 'activo',

&#x20;   FOREIGN KEY (id\_cliente) REFERENCES clientes(id\_cliente)

) ENGINE=InnoDB;



\-- 6. CUOTAS (Seguimiento individual)

CREATE TABLE IF NOT EXISTS cuotas (

&#x20;   id\_cuota INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   id\_prestamo INT NOT NULL,

&#x20;   nro\_cuota INT NOT NULL,

&#x20;   monto\_cuota DECIMAL(15, 2) NOT NULL,

&#x20;   fecha\_vencimiento DATE NOT NULL,

&#x20;   fecha\_pago DATETIME NULL,

&#x20;   monto\_pagado DECIMAL(15, 2) DEFAULT 0.00,

&#x20;   estado\_cuota ENUM('pendiente', 'pagado', 'parcial', 'vencido') DEFAULT 'pendiente',

&#x20;   FOREIGN KEY (id\_prestamo) REFERENCES prestamos(id\_prestamo) ON DELETE CASCADE

) ENGINE=InnoDB;



\-- 7. GESTIÓN DE VEHÍCULOS (Pestaña AUTOSDIDI)

CREATE TABLE IF NOT EXISTS vehiculos (

&#x20;   id\_vehiculo INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   patente VARCHAR(15) UNIQUE NOT NULL,

&#x20;   marca VARCHAR(50) NOT NULL,

&#x20;   modelo VARCHAR(100) NOT NULL,

&#x20;   anio INT,

&#x20;   vencimiento\_seguro DATE,

&#x20;   proximo\_service\_km INT,

&#x20;   estado\_unidad ENUM('operativo', 'taller', 'siniestro', 'fuera\_servicio') DEFAULT 'operativo'

) ENGINE=InnoDB;



\-- 8. OPERACIONES DIDI / RECAUDACIÓN

CREATE TABLE IF NOT EXISTS operaciones\_didi (

&#x20;   id\_operacion INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   id\_vehiculo INT NOT NULL,

&#x20;   id\_chofer INT NOT NULL, -- Relacionado a la tabla clientes o una tabla choferes aparte

&#x20;   fecha\_rendicion DATE NOT NULL,

&#x20;   recaudacion\_bruta DECIMAL(15, 2) NOT NULL,

&#x20;   comision\_plataforma DECIMAL(15, 2) DEFAULT 0.00,

&#x20;   gastos\_combustible DECIMAL(15, 2) DEFAULT 0.00,

&#x20;   gastos\_mantenimiento DECIMAL(15, 2) DEFAULT 0.00,

&#x20;   ganancia\_neta\_unidad DECIMAL(15, 2) NOT NULL,

&#x20;   FOREIGN KEY (id\_vehiculo) REFERENCES vehiculos(id\_vehiculo),

&#x20;   FOREIGN KEY (id\_chofer) REFERENCES clientes(id\_cliente)

) ENGINE=InnoDB;



\-- 9. RECUPERO DE CARTERA (Pestaña PATO A RECUPERAR)

\-- Para deudas que pasaron a gestión especial

CREATE TABLE IF NOT EXISTS recupero\_cartera (

&#x20;   id\_recupero INT AUTO\_INCREMENT PRIMARY KEY,

&#x20;   id\_prestamo INT NOT NULL,

&#x20;   monto\_original\_deuda DECIMAL(15, 2) NOT NULL,

&#x20;   saldo\_pendiente\_actual DECIMAL(15, 2) NOT NULL,

&#x20;   fecha\_pase\_a\_recupero TIMESTAMP DEFAULT CURRENT\_TIMESTAMP,

&#x20;   observaciones\_gestion TEXT, -- Ej: "Se llamó, promete pago lunes"

&#x20;   FOREIGN KEY (id\_prestamo) REFERENCES prestamos(id\_prestamo)

) ENGINE=InnoDB;



\-- 10. INSERCIÓN DE DATOS INICIALES (Usuario Admin)

\-- Password por defecto: admin123 (Cifrado con BCRYPT)

INSERT INTO usuarios (nombre\_completo, username, password\_hash, rol) 

VALUES ('Administrador Sistema', 'admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

