-- Script para crear el sistema de aprobación de puntos
-- Este sistema permite que los ADMIN aprueben o rechazen las asignaciones de puntos del CAJERO

USE app_fidelizacion; -- Cambia esto por el nombre de tu base de datos

-- 1. Crear tabla SolicitudPuntos
CREATE TABLE IF NOT EXISTS SolicitudPuntos (
  id_solicitud INT PRIMARY KEY AUTO_INCREMENT,
  id_usuario_cliente INT NOT NULL COMMENT 'Cliente que recibirá los puntos',
  id_usuario_cajero INT NOT NULL COMMENT 'Cajero que creó la solicitud',
  codigo_cliente VARCHAR(20) NOT NULL COMMENT 'Código del cliente',
  monto_quetzales DECIMAL(10,2) NOT NULL COMMENT 'Monto de la compra',
  puntos_calculados INT NOT NULL COMMENT 'Puntos que se asignarán si se aprueba',
  imagen_comprobante VARCHAR(500) NULL COMMENT 'Foto de la factura/ticket',
  sucursal VARCHAR(100) NULL COMMENT 'Sucursal donde se realizó la compra',
  estado ENUM('PENDIENTE', 'APROBADA', 'RECHAZADA') DEFAULT 'PENDIENTE',
  fecha_solicitud DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_respuesta DATETIME NULL COMMENT 'Fecha en que fue aprobada/rechazada',
  id_usuario_revisor INT NULL COMMENT 'Admin que aprobó/rechazó',
  motivo_rechazo TEXT NULL COMMENT 'Razón del rechazo (si aplica)',
  id_punto_generado INT NULL COMMENT 'ID del registro de puntos generado (si fue aprobada)',
  FOREIGN KEY (id_usuario_cliente) REFERENCES Usuario(id_usuario),
  FOREIGN KEY (id_usuario_cajero) REFERENCES Usuario(id_usuario),
  FOREIGN KEY (id_usuario_revisor) REFERENCES Usuario(id_usuario),
  FOREIGN KEY (id_punto_generado) REFERENCES Puntos(id_punto),
  INDEX idx_estado (estado),
  INDEX idx_fecha_solicitud (fecha_solicitud),
  INDEX idx_cliente (id_usuario_cliente),
  INDEX idx_cajero (id_usuario_cajero)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Solicitudes de asignación de puntos que requieren aprobación';

-- 2. Modificar tabla Puntos para agregar referencia de aprobación
ALTER TABLE Puntos 
ADD COLUMN id_solicitud INT NULL COMMENT 'Solicitud que originó estos puntos',
ADD COLUMN aprobado_por INT NULL COMMENT 'ID del admin que aprobó la asignación',
ADD FOREIGN KEY (id_solicitud) REFERENCES SolicitudPuntos(id_solicitud),
ADD FOREIGN KEY (aprobado_por) REFERENCES Usuario(id_usuario);

-- 3. Verificar las tablas
DESCRIBE SolicitudPuntos;
DESCRIBE Puntos;

-- 4. Consulta de ejemplo para ver solicitudes pendientes
SELECT 
  s.id_solicitud,
  s.codigo_cliente,
  c.nombre AS cliente,
  s.monto_quetzales,
  s.puntos_calculados,
  caj.nombre AS cajero,
  s.fecha_solicitud,
  s.estado,
  s.imagen_comprobante
FROM SolicitudPuntos s
JOIN Usuario c ON s.id_usuario_cliente = c.id_usuario
JOIN Usuario caj ON s.id_usuario_cajero = caj.id_usuario
WHERE s.estado = 'PENDIENTE'
ORDER BY s.fecha_solicitud DESC;
