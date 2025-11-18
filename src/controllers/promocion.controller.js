const Promocion = require('../models/promocion.model');

const crearPromocion = async (req, res) => {
  try {
    const creado = await Promocion.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear promocion', error: error.message });
  }
};

const obtenerPromociones = async (req, res) => {
  try {
    const items = await Promocion.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener promociones', error: error.message });
  }
};

const obtenerPromocionPorId = async (req, res) => {
  try {
    const item = await Promocion.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Promocion no encontrada' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener promocion', error: error.message });
  }
};

const actualizarPromocion = async (req, res) => {
  try {
    const item = await Promocion.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Promocion no encontrada' });
    await item.update(req.body);
    res.json({ mensaje: 'Promocion actualizada', item });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar promocion', error: error.message });
  }
};

const eliminarPromocion = async (req, res) => {
  try {
    const item = await Promocion.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Promocion no encontrada' });
    await item.destroy();
    res.json({ mensaje: 'Promocion eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar promocion', error: error.message });
  }
};

module.exports = {
  crearPromocion,
  obtenerPromociones,
  obtenerPromocionPorId,
  actualizarPromocion,
  eliminarPromocion,
};
