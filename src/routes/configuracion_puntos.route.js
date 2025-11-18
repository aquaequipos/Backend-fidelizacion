const express = require('express');
const router = express.Router();
const configPuntosController = require('../controllers/configuracion_puntos.controller');

router.post('/create', configPuntosController.crearConfiguracionPuntos);
router.get('/', configPuntosController.obtenerConfiguracionesPuntos);
router.get('/:id', configPuntosController.obtenerConfiguracionPuntosPorId);
router.patch('/:id', configPuntosController.actualizarConfiguracionPuntos);
router.delete('/:id', configPuntosController.eliminarConfiguracionPuntos);

module.exports = router;
