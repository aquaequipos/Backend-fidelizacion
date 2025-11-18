const express = require('express');
const router = express.Router();
const productoController = require('../controllers/producto.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const requireRole = require('../middlewares/requireRole');

router.post('/create', verifyFirebaseToken, requireRole('ADMIN'), productoController.crearProducto);
// Endpoint para vincular producto a temporada
router.post('/agregar-a-temporada', verifyFirebaseToken, requireRole('ADMIN'), productoController.agregarProductoATemporada);
// Endpoint para agregar producto de WooCommerce a temporada
router.post('/agregar-woo-a-temporada', verifyFirebaseToken, requireRole('ADMIN'), productoController.agregarProductoWooATemporada);

// Endpoint para obtener productos de WooCommerce
router.get('/woocommerce', verifyFirebaseToken, requireRole('ADMIN'), productoController.obtenerProductosWooController);
router.get('/', productoController.obtenerProductos);
router.get('/:id', productoController.obtenerProductoPorId);
router.patch('/:id', verifyFirebaseToken, requireRole('ADMIN'), productoController.actualizarProducto);
router.delete('/:id', verifyFirebaseToken, requireRole('ADMIN'), productoController.eliminarProducto);

module.exports = router;
