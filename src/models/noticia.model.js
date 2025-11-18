const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Noticia = sequelize.define('Noticia', {
  id_noticia: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  titulo: { 
    type: DataTypes.STRING(200), 
    allowNull: false 
  },
  contenido: { 
    type: DataTypes.TEXT, 
    allowNull: false 
  },
  imagen_url: { 
    type: DataTypes.STRING(500), 
    allowNull: true 
  },
  fecha_publicacion: { 
    type: DataTypes.DATE, 
    allowNull: false, 
    defaultValue: DataTypes.NOW 
  },
  activo: { 
    type: DataTypes.BOOLEAN, 
    allowNull: false, 
    defaultValue: true 
  },
  id_usuario_creador: { 
    type: DataTypes.INTEGER, 
    allowNull: true 
  },
}, {
  tableName: 'Noticia',
  timestamps: false,
});

module.exports = Noticia;
