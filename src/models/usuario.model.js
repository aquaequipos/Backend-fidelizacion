const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Usuario = sequelize.define('Usuario', {
  id_usuario: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING(100), allowNull: false },
  correo: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  foto_perfil: { type: DataTypes.STRING(255), allowNull: true },
  rol: { type: DataTypes.ENUM('ADMIN', 'CAJERO', 'CLIENTE'), allowNull: false, defaultValue: 'CLIENTE' },
  fecha_registro: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  estado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  firebase_uid: { type: DataTypes.STRING(128), allowNull: true, unique: true },
  codigo_cliente: { type: DataTypes.STRING(10), allowNull: true, unique: true },
  fcm_token: { type: DataTypes.STRING(255), allowNull: true },
}, {
  tableName: 'Usuario',
  timestamps: false,
});

module.exports = Usuario;
