const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Puntos = sequelize.define('Puntos', {
  id_punto: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_usuario: { type: DataTypes.INTEGER, allowNull: false },
  tipo: { type: DataTypes.ENUM('ACUMULACION', 'CANJE'), allowNull: false },
  puntos: { type: DataTypes.INTEGER, allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  id_sucursal: { type: DataTypes.INTEGER, allowNull: true },
  imagen_comprobante: { type: DataTypes.STRING(500), allowNull: true }, // Foto del comprobante
  id_solicitud: { type: DataTypes.INTEGER, allowNull: true }, // Referencia a la solicitud que lo originó
  aprobado_por: { type: DataTypes.INTEGER, allowNull: true }, // ID del admin que aprobó
}, {
  tableName: 'Puntos',
  timestamps: false,
});

module.exports = Puntos;
