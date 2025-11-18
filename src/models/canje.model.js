const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Canje = sequelize.define('Canje', {
  id_canje: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_usuario: { type: DataTypes.INTEGER, allowNull: false },
  id_producto: { type: DataTypes.INTEGER, allowNull: false },
  codigo_qr: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  fecha_canje: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  validado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  id_cajero: { type: DataTypes.INTEGER, allowNull: true },
}, {
  tableName: 'Canje',
  timestamps: false,
});

module.exports = Canje;
