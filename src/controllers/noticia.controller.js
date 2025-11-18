const Noticia = require('../models/noticia.model');
const Usuario = require('../models/usuario.model');

// Crear noticia (solo ADMIN)
const crearNoticia = async (req, res) => {
  try {
    const { titulo, contenido, imagen_url } = req.body;
    
    if (!titulo || !contenido) {
      return res.status(400).json({ mensaje: 'Título y contenido son requeridos' });
    }

    const noticia = await Noticia.create({
      titulo,
      contenido,
      imagen_url,
      id_usuario_creador: req.user?.id_usuario || null,
    });

    res.status(201).json({
      mensaje: 'Noticia creada exitosamente',
      noticia,
    });
  } catch (error) {
    console.error('Error al crear noticia:', error);
    res.status(500).json({ mensaje: 'Error al crear noticia', error: error.message });
  }
};

// Obtener todas las noticias activas (público)
const obtenerNoticias = async (req, res) => {
  try {
    const noticias = await Noticia.findAll({
      where: { activo: true },
      order: [['fecha_publicacion', 'DESC']],
      include: [{
        model: Usuario,
        as: 'creador',
        attributes: ['nombre', 'correo'],
      }],
    });

    res.json(noticias);
  } catch (error) {
    console.error('Error al obtener noticias:', error);
    res.status(500).json({ mensaje: 'Error al obtener noticias', error: error.message });
  }
};

// Obtener todas las noticias (incluye inactivas - solo ADMIN)
const obtenerTodasNoticias = async (req, res) => {
  try {
    const noticias = await Noticia.findAll({
      order: [['fecha_publicacion', 'DESC']],
      include: [{
        model: Usuario,
        as: 'creador',
        attributes: ['nombre', 'correo'],
      }],
    });

    res.json(noticias);
  } catch (error) {
    console.error('Error al obtener todas las noticias:', error);
    res.status(500).json({ mensaje: 'Error al obtener noticias', error: error.message });
  }
};

// Obtener noticia por ID
const obtenerNoticiaPorId = async (req, res) => {
  try {
    const noticia = await Noticia.findByPk(req.params.id, {
      include: [{
        model: Usuario,
        as: 'creador',
        attributes: ['nombre', 'correo'],
      }],
    });

    if (!noticia) {
      return res.status(404).json({ mensaje: 'Noticia no encontrada' });
    }

    res.json(noticia);
  } catch (error) {
    console.error('Error al obtener noticia:', error);
    res.status(500).json({ mensaje: 'Error al obtener noticia', error: error.message });
  }
};

// Actualizar noticia (solo ADMIN)
const actualizarNoticia = async (req, res) => {
  try {
    const noticia = await Noticia.findByPk(req.params.id);

    if (!noticia) {
      return res.status(404).json({ mensaje: 'Noticia no encontrada' });
    }

    await noticia.update(req.body);

    res.json({
      mensaje: 'Noticia actualizada exitosamente',
      noticia,
    });
  } catch (error) {
    console.error('Error al actualizar noticia:', error);
    res.status(500).json({ mensaje: 'Error al actualizar noticia', error: error.message });
  }
};

// Eliminar noticia (soft delete - solo ADMIN)
const eliminarNoticia = async (req, res) => {
  try {
    const noticia = await Noticia.findByPk(req.params.id);

    if (!noticia) {
      return res.status(404).json({ mensaje: 'Noticia no encontrada' });
    }

    // Soft delete - marcar como inactiva
    await noticia.update({ activo: false });

    res.json({
      mensaje: 'Noticia eliminada exitosamente',
    });
  } catch (error) {
    console.error('Error al eliminar noticia:', error);
    res.status(500).json({ mensaje: 'Error al eliminar noticia', error: error.message });
  }
};

// Eliminar permanentemente (solo ADMIN)
const eliminarPermanentemente = async (req, res) => {
  try {
    const noticia = await Noticia.findByPk(req.params.id);

    if (!noticia) {
      return res.status(404).json({ mensaje: 'Noticia no encontrada' });
    }

    await noticia.destroy();

    res.json({
      mensaje: 'Noticia eliminada permanentemente',
    });
  } catch (error) {
    console.error('Error al eliminar noticia:', error);
    res.status(500).json({ mensaje: 'Error al eliminar noticia', error: error.message });
  }
};

module.exports = {
  crearNoticia,
  obtenerNoticias,
  obtenerTodasNoticias,
  obtenerNoticiaPorId,
  actualizarNoticia,
  eliminarNoticia,
  eliminarPermanentemente,
};
