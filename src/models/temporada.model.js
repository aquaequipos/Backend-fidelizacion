const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Temporada = sequelize.define('Temporada', {
  id_temporada: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: true },
  imagen: { type: DataTypes.STRING(255), allowNull: true },
  fecha_inicio: { type: DataTypes.DATEONLY, allowNull: false },
  fecha_fin: { type: DataTypes.DATEONLY, allowNull: false },
  activa: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, {
  tableName: 'Temporada',
  timestamps: false,
});

module.exports = Temporada;
