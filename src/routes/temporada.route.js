const express = require('express');
const router = express.Router();
const temporadaController = require('../controllers/temporada.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const requireRole = require('../middlewares/requireRole');

router.post('/', verifyFirebaseToken, requireRole('ADMIN'), temporadaController.crearTemporada);
router.get('/', temporadaController.obtenerTemporadas);
router.get('/activa', temporadaController.obtenerTemporadaActiva); // ANTES del /:id
router.get('/:id', temporadaController.obtenerTemporadaPorId);
router.get('/:id/productos', temporadaController.obtenerProductosDeTemporada);
router.patch('/:id', verifyFirebaseToken, requireRole('ADMIN'), temporadaController.actualizarTemporada);
router.delete('/:id', verifyFirebaseToken, requireRole('ADMIN'), temporadaController.eliminarTemporada);

// Rutas para activar/desactivar temporadas
router.post('/:id/activar', verifyFirebaseToken, requireRole('ADMIN'), temporadaController.activarTemporada);
router.post('/:id/desactivar', verifyFirebaseToken, requireRole('ADMIN'), temporadaController.desactivarTemporada);
router.post('/desactivar-vencidas', verifyFirebaseToken, requireRole('ADMIN'), temporadaController.desactivarTemporadasVencidas);

module.exports = router;
