const express = require('express');
const router = express.Router();
const sucursalController = require('../controllers/sucursal.controller');

router.post('/create', sucursalController.crearSucursal);
router.get('/', sucursalController.obtenerSucursales);
router.get('/:id', sucursalController.obtenerSucursalPorId);
router.patch('/:id', sucursalController.actualizarSucursal);
router.delete('/:id', sucursalController.eliminarSucursal);

module.exports = router;
