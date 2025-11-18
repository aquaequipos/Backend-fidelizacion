const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Sucursal = sequelize.define('Sucursal', {
  id_sucursal: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  direccion: { type: DataTypes.STRING(255), allowNull: true },
  telefono: { type: DataTypes.STRING(15), allowNull: true },
}, {
  tableName: 'Sucursal',
  timestamps: false,
});

module.exports = Sucursal;
