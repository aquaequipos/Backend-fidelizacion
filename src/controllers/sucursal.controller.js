const Sucursal = require('../models/sucursal.model');

const crearSucursal = async (req, res) => {
  try {
    const creado = await Sucursal.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear sucursal', error: error.message });
  }
};

const obtenerSucursales = async (req, res) => {
  try {
    const items = await Sucursal.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener sucursales', error: error.message });
  }
};

const obtenerSucursalPorId = async (req, res) => {
  try {
    const item = await Sucursal.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Sucursal no encontrada' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener sucursal', error: error.message });
  }
};

const actualizarSucursal = async (req, res) => {
  try {
    const item = await Sucursal.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Sucursal no encontrada' });
    await item.update(req.body);
    res.json({ mensaje: 'Sucursal actualizada', item });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar sucursal', error: error.message });
  }
};

const eliminarSucursal = async (req, res) => {
  try {
    const item = await Sucursal.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Sucursal no encontrada' });
    await item.destroy();
    res.json({ mensaje: 'Sucursal eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar sucursal', error: error.message });
  }
};

module.exports = {
  crearSucursal,
  obtenerSucursales,
  obtenerSucursalPorId,
  actualizarSucursal,
  eliminarSucursal,
};
