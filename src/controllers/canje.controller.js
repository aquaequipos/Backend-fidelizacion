const Canje = require('../models/canje.model');

const crearCanje = async (req, res) => {
  try {
    const creado = await Canje.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear canje', error: error.message });
  }
};

const obtenerCanjes = async (req, res) => {
  try {
    const items = await Canje.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener canjes', error: error.message });
  }
};

const obtenerCanjePorId = async (req, res) => {
  try {
    const item = await Canje.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Canje no encontrado' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener canje', error: error.message });
  }
};

const actualizarCanje = async (req, res) => {
  try {
    const item = await Canje.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Canje no encontrado' });
    await item.update(req.body);
    res.json({ mensaje: 'Canje actualizado', item });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar canje', error: error.message });
  }
};

const eliminarCanje = async (req, res) => {
  try {
    const item = await Canje.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Canje no encontrado' });
    await item.destroy();
    res.json({ mensaje: 'Canje eliminado' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar canje', error: error.message });
  }
};

module.exports = {
  crearCanje,
  obtenerCanjes,
  obtenerCanjePorId,
  actualizarCanje,
  eliminarCanje,
};
