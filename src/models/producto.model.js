const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Producto = sequelize.define('Producto', {
  id_producto: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  imagen: { type: DataTypes.STRING(255), allowNull: true },
  puntos_requeridos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  precio_referencial: { type: DataTypes.DECIMAL(10,2), allowNull: true },
  disponible: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  es_promocion_temporal: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  id_temporada: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'Producto',
  timestamps: false,
});

module.exports = Producto;
