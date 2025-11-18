const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SolicitudPuntos = sequelize.define('SolicitudPuntos', {
  id_solicitud: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  id_usuario_cliente: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    comment: 'Cliente que recibirá los puntos'
  },
  id_usuario_cajero: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    comment: 'Cajero que creó la solicitud'
  },
  codigo_cliente: { 
    type: DataTypes.STRING(20), 
    allowNull: false 
  },
  monto_quetzales: { 
    type: DataTypes.DECIMAL(10, 2), 
    allowNull: false 
  },
  puntos_calculados: { 
    type: DataTypes.INTEGER, 
    allowNull: false,
    comment: 'Puntos que se asignarán si se aprueba'
  },
  imagen_comprobante: { 
    type: DataTypes.STRING(500), 
    allowNull: true,
    comment: 'Foto de la factura/ticket'
  },
  sucursal: { 
    type: DataTypes.STRING(100), 
    allowNull: true 
  },
  estado: { 
    type: DataTypes.ENUM('PENDIENTE', 'APROBADA', 'RECHAZADA'), 
    allowNull: false, 
    defaultValue: 'PENDIENTE' 
  },
  fecha_solicitud: { 
    type: DataTypes.DATE, 
    allowNull: false, 
    defaultValue: DataTypes.NOW 
  },
  fecha_respuesta: { 
    type: DataTypes.DATE, 
    allowNull: true,
    comment: 'Fecha en que fue aprobada/rechazada'
  },
  id_usuario_revisor: { 
    type: DataTypes.INTEGER, 
    allowNull: true,
    comment: 'Admin que aprobó/rechazó'
  },
  motivo_rechazo: { 
    type: DataTypes.TEXT, 
    allowNull: true,
    comment: 'Razón del rechazo (si aplica)'
  },
  id_punto_generado: { 
    type: DataTypes.INTEGER, 
    allowNull: true,
    comment: 'ID del registro de puntos generado (si fue aprobada)'
  },
}, {
  tableName: 'SolicitudPuntos',
  timestamps: false,
});

module.exports = SolicitudPuntos;
