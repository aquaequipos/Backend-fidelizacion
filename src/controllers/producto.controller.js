const Producto = require('../models/producto.model');
const { Op } = require('sequelize');

const crearProducto = async (req, res) => {
  try {
    const creado = await Producto.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear producto', error: error.message });
  }
};

const obtenerProductos = async (req, res) => {
  try {
    const productos = await Producto.findAll();
    res.json(productos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error: error.message });
  }
};

const obtenerProductoPorId = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    res.json(producto);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener producto', error: error.message });
  }
};

const actualizarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    await producto.update(req.body);
    res.json({ mensaje: 'Producto actualizado', producto });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar producto', error: error.message });
  }
};

const eliminarProducto = async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    await producto.destroy();
    res.json({ mensaje: 'Producto eliminado' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar producto', error: error.message });
  }
};

const ProductoTemporada = require('../models/producto_temporada.model');
const { obtenerProductosWoo } = require('../utils/woocommerce');
// Endpoint para obtener productos de WooCommerce
const obtenerProductosWooController = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 20;
    const result = await obtenerProductosWoo(page, perPage);
    res.json(result);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener productos de WooCommerce', error: error.message });
  }
};

// Endpoint para agregar productos a una temporada
const agregarProductoATemporada = async (req, res) => {
  try {
    const { id_temporada, id_producto } = req.body;
    if (!id_temporada || !id_producto) {
      return res.status(400).json({ mensaje: 'id_temporada y id_producto son requeridos' });
    }
    // Verifica si ya existe la relación
    const existe = await ProductoTemporada.findOne({ where: { id_temporada, id_producto } });
    if (existe) {
      return res.status(409).json({ mensaje: 'El producto ya está vinculado a la temporada' });
    }
    const vinculo = await ProductoTemporada.create({ id_temporada, id_producto });
    res.status(201).json({ mensaje: 'Producto agregado a temporada', vinculo });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al agregar producto a temporada', error: error.message });
  }
};

// Endpoint para agregar producto de WooCommerce a temporada
const agregarProductoWooATemporada = async (req, res) => {
  try {
    const { id_temporada, productoWoo, puntos_requeridos } = req.body;
    
    if (!id_temporada || !productoWoo) {
      return res.status(400).json({ mensaje: 'id_temporada y productoWoo son requeridos' });
    }

    if (!puntos_requeridos || puntos_requeridos <= 0) {
      return res.status(400).json({ mensaje: 'puntos_requeridos debe ser mayor a 0' });
    }

    // 1. Buscar o crear el producto en la BD local basado en el ID de WooCommerce
    const [producto, creado] = await Producto.findOrCreate({
      where: { nombre: productoWoo.name }, // Podrías usar un campo específico de WooCommerce si lo tienes
      defaults: {
        nombre: productoWoo.name,
        descripcion: productoWoo.description || productoWoo.short_description || '',
        imagen: productoWoo.images && productoWoo.images.length > 0 ? productoWoo.images[0].src : null,
        puntos_requeridos: puntos_requeridos,
        precio_referencial: productoWoo.price ? parseFloat(productoWoo.price) : null,
        disponible: productoWoo.stock_status === 'instock',
        es_promocion_temporal: false,
      }
    });

    // Si el producto ya existía, actualizar puntos si es necesario
    if (!creado) {
      await producto.update({ puntos_requeridos });
    }

    // 2. Verificar si ya existe la relación con la temporada
    const existe = await ProductoTemporada.findOne({ 
      where: { id_temporada, id_producto: producto.id_producto } 
    });
    
    if (existe) {
      return res.status(409).json({ 
        mensaje: 'El producto ya está vinculado a esta temporada',
        producto 
      });
    }

    // 3. Crear la relación
    const vinculo = await ProductoTemporada.create({ 
      id_temporada, 
      id_producto: producto.id_producto 
    });

    res.status(201).json({ 
      mensaje: creado ? 'Producto creado y agregado a temporada' : 'Producto agregado a temporada',
      producto,
      vinculo 
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al agregar producto de WooCommerce a temporada', error: error.message });
  }
};

module.exports = {
  crearProducto,
  obtenerProductos,
  obtenerProductoPorId,
  actualizarProducto,
  eliminarProducto,
  agregarProductoATemporada,
  agregarProductoWooATemporada,
  obtenerProductosWooController,
};
