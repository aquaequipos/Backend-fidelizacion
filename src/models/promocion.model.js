const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Promocion = sequelize.define('Promocion', {
  id_promocion: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  fecha_inicio: { type: DataTypes.DATEONLY, allowNull: false },
  fecha_fin: { type: DataTypes.DATEONLY, allowNull: false },
  puntos_extra: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  activa: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, {
  tableName: 'Promocion',
  timestamps: false,
});

module.exports = Promocion;
