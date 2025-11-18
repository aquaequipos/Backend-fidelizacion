-- Script para agregar la columna imagen_comprobante a la tabla Puntos
-- Ejecutar en MySQL Workbench o en tu cliente MySQL

USE app_fidelizacion; -- Cambia esto por el nombre de tu base de datos

ALTER TABLE Puntos 
ADD COLUMN imagen_comprobante VARCHAR(500) NULL 
COMMENT 'URL de la imagen del comprobante de compra';

-- Verificar que se agregó correctamente
DESCRIBE Puntos;
