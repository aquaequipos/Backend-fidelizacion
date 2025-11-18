const express = require('express');
const router = express.Router();
const notificacionController = require('../controllers/notificacion.controller');

router.post('/create', notificacionController.crearNotificacion);
router.get('/', notificacionController.obtenerNotificaciones);
router.get('/usuario', notificacionController.obtenerNotificacionesUsuario);
router.get('/:id', notificacionController.obtenerNotificacionPorId);
router.patch('/:id', notificacionController.actualizarNotificacion);
router.patch('/:id/leida', notificacionController.marcarComoLeida);
router.post('/marcar-todas-leidas', notificacionController.marcarTodasComoLeidas);
router.delete('/:id', notificacionController.eliminarNotificacion);

module.exports = router;
