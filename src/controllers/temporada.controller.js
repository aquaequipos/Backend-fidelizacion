const Temporada = require('../models/temporada.model');
const Producto = require('../models/producto.model');
const { Op } = require('sequelize');

const crearTemporada = async (req, res) => {
  console.log('POST /temporada - Datos recibidos:', req.body);
  try {
    const creado = await Temporada.create(req.body);
    console.log('Temporada creada exitosamente:', creado.toJSON());
    res.status(201).json(creado);
  } catch (error) {
    console.error('Error al crear temporada:', error);
    res.status(500).json({ mensaje: 'Error al crear temporada', error: error.message });
  }
};

const obtenerTemporadas = async (req, res) => {
  try {
    const items = await Temporada.findAll();
    res.json(items);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener temporadas', error: error.message });
  }
};

const obtenerTemporadaPorId = async (req, res) => {
  try {
    const item = await Temporada.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Temporada no encontrada' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener temporada', error: error.message });
  }
};

const actualizarTemporada = async (req, res) => {
  try {
    const item = await Temporada.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Temporada no encontrada' });
    await item.update(req.body);
    res.json({ mensaje: 'Temporada actualizada', item });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar temporada', error: error.message });
  }
};

const eliminarTemporada = async (req, res) => {
  try {
    const item = await Temporada.findByPk(req.params.id);
    if (!item) return res.status(404).json({ mensaje: 'Temporada no encontrada' });
    await item.destroy();
    res.json({ mensaje: 'Temporada eliminada' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar temporada', error: error.message });
  }
};

const obtenerProductosDeTemporada = async (req, res) => {
  try {
    const temporada = await Temporada.findByPk(req.params.id, {
      include: [{
        model: Producto,
        as: 'productos',
        through: { attributes: [] } // No incluir campos de la tabla intermedia
      }]
    });
    
    if (!temporada) {
      return res.status(404).json({ mensaje: 'Temporada no encontrada' });
    }
    
    res.json(temporada.productos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener productos de temporada', error: error.message });
  }
};

const activarTemporada = async (req, res) => {
  try {
    const temporada = await Temporada.findByPk(req.params.id, {
      include: [{
        model: Producto,
        as: 'productos',
        through: { attributes: [] }
      }]
    });
    
    if (!temporada) {
      return res.status(404).json({ mensaje: 'Temporada no encontrada' });
    }

    // Validaciones
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const fechaInicio = new Date(temporada.fecha_inicio);
    const fechaFin = new Date(temporada.fecha_fin);
    
    // 1. Validar que la fecha actual esté en el rango
    if (hoy < fechaInicio) {
      return res.status(400).json({ 
        mensaje: `No se puede activar. La temporada inicia el ${temporada.fecha_inicio}` 
      });
    }
    
    if (hoy > fechaFin) {
      return res.status(400).json({ 
        mensaje: `No se puede activar. La temporada finalizó el ${temporada.fecha_fin}` 
      });
    }
    
    // 2. Validar que tenga al menos 1 producto
    if (!temporada.productos || temporada.productos.length === 0) {
      return res.status(400).json({ 
        mensaje: 'No se puede activar una temporada sin productos' 
      });
    }
    
    // 3. Desactivar todas las demás temporadas (solo una activa a la vez)
    await Temporada.update(
      { activa: false },
      { where: { id_temporada: { [Op.ne]: temporada.id_temporada } } }
    );
    
    // 4. Activar esta temporada
    await temporada.update({ activa: true });
    
    res.json({ 
      mensaje: 'Temporada activada exitosamente', 
      temporada 
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al activar temporada', error: error.message });
  }
};

const desactivarTemporada = async (req, res) => {
  try {
    const temporada = await Temporada.findByPk(req.params.id);
    
    if (!temporada) {
      return res.status(404).json({ mensaje: 'Temporada no encontrada' });
    }
    
    await temporada.update({ activa: false });
    
    res.json({ 
      mensaje: 'Temporada desactivada exitosamente', 
      temporada 
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al desactivar temporada', error: error.message });
  }
};

const desactivarTemporadasVencidas = async (req, res) => {
  try {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const result = await Temporada.update(
      { activa: false },
      { 
        where: { 
          activa: true,
          fecha_fin: { [Op.lt]: hoy }
        } 
      }
    );
    
    res.json({ 
      mensaje: 'Temporadas vencidas desactivadas', 
      cantidad: result[0] 
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al desactivar temporadas vencidas', error: error.message });
  }
};

const obtenerTemporadaActiva = async (req, res) => {
  try {
    const temporada = await Temporada.findOne({ 
      where: { activa: true },
      include: [{
        model: Producto,
        as: 'productos',
        through: { attributes: [] }
      }]
    });
    
    if (!temporada) {
      return res.json({ 
        mensaje: 'No hay temporada activa actualmente',
        temporada: null,
        productos: []
      });
    }
    
    res.json({ 
      temporada,
      productos: temporada.productos 
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener temporada activa', error: error.message });
  }
};

module.exports = {
  crearTemporada,
  obtenerTemporadas,
  obtenerTemporadaPorId,
  actualizarTemporada,
  eliminarTemporada,
  obtenerProductosDeTemporada,
  activarTemporada,
  desactivarTemporada,
  desactivarTemporadasVencidas,
  obtenerTemporadaActiva,
};
