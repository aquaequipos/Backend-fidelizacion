const ConfiguracionPuntos = require('../models/configuracion_puntos.model');

const crearConfiguracionPuntos = async (req, res) => {
  try {
    const creado = await ConfiguracionPuntos.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear configuración de puntos', error: error.message });
  }
};

const obtenerConfiguracionesPuntos = async (req, res) => {
  try {
    const items = await ConfiguracionPuntos.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener configuraciones', error: error.message });
  }
};

const obtenerConfiguracionPuntosPorId = async (req, res) => {
  try {
    const item = await ConfiguracionPuntos.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Configuración no encontrada' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener configuración', error: error.message });
  }
};

const actualizarConfiguracionPuntos = async (req, res) => {
  try {
    const item = await ConfiguracionPuntos.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Configuración no encontrada' });
    await item.update(req.body);
    res.json({ mensaje: 'Configuración actualizada', item });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar configuración', error: error.message });
  }
};

const eliminarConfiguracionPuntos = async (req, res) => {
  try {
    const item = await ConfiguracionPuntos.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Configuración no encontrada' });
    await item.destroy();
    res.json({ mensaje: 'Configuración eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar configuración', error: error.message });
  }
};

module.exports = {
  crearConfiguracionPuntos,
  obtenerConfiguracionesPuntos,
  obtenerConfiguracionPuntosPorId,
  actualizarConfiguracionPuntos,
  eliminarConfiguracionPuntos,
};
