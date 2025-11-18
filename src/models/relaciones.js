// relaciones.js — define las asociaciones usando los modelos *.model.js
// Sigue la convención que usas: require los modelos y exportar un objeto con ellos.

const Usuario = require('./usuario.model');
const Sucursal = require('./sucursal.model');
const Temporada = require('./temporada.model');
const Producto = require('./producto.model');
const ProductoTemporada = require('./producto_temporada.model');
const Promocion = require('./promocion.model');
const Puntos = require('./puntos.model');
const Canje = require('./canje.model');
const ConfiguracionPuntos = require('./configuracion_puntos.model');
const Notificacion = require('./notificacion.model');
const Noticia = require('./noticia.model');
const SolicitudPuntos = require('./solicitud_puntos.model');

// Relación Usuario - Puntos
Puntos.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });
Usuario.hasMany(Puntos, { foreignKey: 'id_usuario', as: 'puntos' });

// Relación Sucursal - Puntos
Puntos.belongsTo(Sucursal, { foreignKey: 'id_sucursal', as: 'sucursal' });
Sucursal.hasMany(Puntos, { foreignKey: 'id_sucursal', as: 'puntos' });

// Relación muchos a muchos entre Producto y Temporada
Producto.belongsToMany(Temporada, { through: ProductoTemporada, foreignKey: 'id_producto', otherKey: 'id_temporada', as: 'temporadas' });
Temporada.belongsToMany(Producto, { through: ProductoTemporada, foreignKey: 'id_temporada', otherKey: 'id_producto', as: 'productos' });

// Relación Producto - Canje
Canje.belongsTo(Producto, { foreignKey: 'id_producto', as: 'producto' });
Producto.hasMany(Canje, { foreignKey: 'id_producto', as: 'canjes' });

// Relación Canje - Usuario (cliente)
Canje.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });
Usuario.hasMany(Canje, { foreignKey: 'id_usuario', as: 'canjes' });

// Relación Canje - Cajero (usuario)
Canje.belongsTo(Usuario, { foreignKey: 'id_cajero', as: 'cajero' });
Usuario.hasMany(Canje, { foreignKey: 'id_cajero', as: 'cajeroCanjes' });

// Relación Usuario - Notificacion
Notificacion.belongsTo(Usuario, { foreignKey: 'id_usuario', as: 'usuario' });
Usuario.hasMany(Notificacion, { foreignKey: 'id_usuario', as: 'notificaciones' });

// Relación Usuario - Noticia (creador)
Noticia.belongsTo(Usuario, { foreignKey: 'id_usuario_creador', as: 'creador' });
Usuario.hasMany(Noticia, { foreignKey: 'id_usuario_creador', as: 'noticias' });

// Relaciones SolicitudPuntos
SolicitudPuntos.belongsTo(Usuario, { foreignKey: 'id_usuario_cliente', as: 'cliente' });
SolicitudPuntos.belongsTo(Usuario, { foreignKey: 'id_usuario_cajero', as: 'cajero' });
SolicitudPuntos.belongsTo(Usuario, { foreignKey: 'id_usuario_revisor', as: 'revisor' });
SolicitudPuntos.belongsTo(Puntos, { foreignKey: 'id_punto_generado', as: 'puntoGenerado' });

// Relación Puntos - SolicitudPuntos
Puntos.belongsTo(SolicitudPuntos, { foreignKey: 'id_solicitud', as: 'solicitud' });
Puntos.belongsTo(Usuario, { foreignKey: 'aprobado_por', as: 'aprobador' });

module.exports = {
  Usuario,
  Sucursal,
  Temporada,
  Producto,
  Promocion,
  Puntos,
  Canje,
  ConfiguracionPuntos,
  Notificacion,
  Noticia,
  SolicitudPuntos,
  ProductoTemporada,
};
