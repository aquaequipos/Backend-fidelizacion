const Notificacion = require('../models/notificacion.model');
const Usuario = require('../models/usuario.model');

const crearNotificacion = async (req, res) => {
  try {
    const creado = await Notificacion.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear notificación', error: error.message });
  }
};

const obtenerNotificaciones = async (req, res) => {
  try {
    const items = await Notificacion.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener notificaciones', error: error.message });
  }
};

const obtenerNotificacionPorId = async (req, res) => {
  try {
    const item = await Notificacion.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener notificación', error: error.message });
  }
};

const actualizarNotificacion = async (req, res) => {
  try {
    const item = await Notificacion.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    await item.update(req.body);
    res.json({ mensaje: 'Notificación actualizada', item });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar notificación', error: error.message });
  }
};

const eliminarNotificacion = async (req, res) => {
  try {
    const item = await Notificacion.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    await item.destroy();
    res.json({ mensaje: 'Notificación eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar notificación', error: error.message });
  }
};

// Obtener notificaciones de un usuario específico
const obtenerNotificacionesUsuario = async (req, res) => {
  try {
    const { codigo_cliente, id_usuario } = req.query;
    
    let userId = id_usuario;
    
    // Si viene codigo_cliente, buscar el usuario
    if (codigo_cliente && !userId) {
      const usuario = await Usuario.findOne({ where: { codigo_cliente } });
      if (!usuario) {
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }
      userId = usuario.id_usuario;
    }
    
    if (!userId) {
      return res.status(400).json({ mensaje: 'Proporciona id_usuario o codigo_cliente' });
    }
    
    // Obtener notificaciones ordenadas por fecha (más recientes primero)
    const notificaciones = await Notificacion.findAll({
      where: { id_usuario: userId },
      order: [['fecha_envio', 'DESC']],
    });
    
    // Contar no leídas
    const noLeidas = notificaciones.filter(n => !n.leido).length;
    
    res.json({
      total: notificaciones.length,
      no_leidas: noLeidas,
      notificaciones,
    });
  } catch (error) {
    console.error('Error al obtener notificaciones del usuario:', error);
    res.status(500).json({ mensaje: 'Error al obtener notificaciones', error: error.message });
  }
};

// Marcar notificación como leída
const marcarComoLeida = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notificacion = await Notificacion.findByPk(id);
    if (!notificacion) {
      return res.status(404).json({ mensaje: 'Notificación no encontrada' });
    }
    
    await notificacion.update({ leido: true });
    
    res.json({ 
      mensaje: 'Notificación marcada como leída',
      notificacion,
    });
  } catch (error) {
    console.error('Error al marcar notificación:', error);
    res.status(500).json({ mensaje: 'Error al marcar notificación', error: error.message });
  }
};

// Marcar todas las notificaciones de un usuario como leídas
const marcarTodasComoLeidas = async (req, res) => {
  try {
    const { codigo_cliente, id_usuario } = req.body;
    
    let userId = id_usuario;
    
    if (codigo_cliente && !userId) {
      const usuario = await Usuario.findOne({ where: { codigo_cliente } });
      if (!usuario) {
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }
      userId = usuario.id_usuario;
    }
    
    if (!userId) {
      return res.status(400).json({ mensaje: 'Proporciona id_usuario o codigo_cliente' });
    }
    
    const [updated] = await Notificacion.update(
      { leido: true },
      { where: { id_usuario: userId, leido: false } }
    );
    
    res.json({ 
      mensaje: 'Notificaciones actualizadas',
      actualizadas: updated,
    });
  } catch (error) {
    console.error('Error al marcar todas las notificaciones:', error);
    res.status(500).json({ mensaje: 'Error al actualizar notificaciones', error: error.message });
  }
};

module.exports = {
  crearNotificacion,
  obtenerNotificaciones,
  obtenerNotificacionPorId,
  actualizarNotificacion,
  eliminarNotificacion,
  obtenerNotificacionesUsuario,
  marcarComoLeida,
  marcarTodasComoLeidas,
};
