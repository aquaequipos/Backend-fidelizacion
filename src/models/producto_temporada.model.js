const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ProductoTemporada = sequelize.define('ProductoTemporada', {
  id_producto_temporada: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_producto: { type: DataTypes.INTEGER, allowNull: false },
  id_temporada: { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'ProductoTemporada',
  timestamps: false,
});

module.exports = ProductoTemporada;
