const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ConfiguracionPuntos = sequelize.define('ConfiguracionPuntos', {
  id_config: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  puntos_por_quetzal: { type: DataTypes.DECIMAL(5,2), allowNull: false },
  fecha_vigencia: { type: DataTypes.DATEONLY, allowNull: false },
}, {
  tableName: 'Configuracion_Puntos',
  timestamps: false,
});

module.exports = ConfiguracionPuntos;
