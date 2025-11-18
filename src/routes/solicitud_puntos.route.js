const express = require('express');
const router = express.Router();
const solicitudPuntosController = require('../controllers/solicitud_puntos.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const requireRole = require('../middlewares/requireRole');

// Rutas para CAJERO
router.post(
  '/',
  verifyFirebaseToken,
  requireRole('CAJERO', 'ADMIN'),
  solicitudPuntosController.crearSolicitud
);

// Rutas para ADMIN
router.get(
  '/pendientes',
  verifyFirebaseToken,
  requireRole('ADMIN'),
  solicitudPuntosController.obtenerSolicitudesPendientes
);

router.get(
  '/todas',
  verifyFirebaseToken,
  requireRole('ADMIN'),
  solicitudPuntosController.obtenerTodasSolicitudes
);

router.patch(
  '/:id/aprobar',
  verifyFirebaseToken,
  requireRole('ADMIN'),
  solicitudPuntosController.aprobarSolicitud
);

router.patch(
  '/:id/rechazar',
  verifyFirebaseToken,
  requireRole('ADMIN'),
  solicitudPuntosController.rechazarSolicitud
);

module.exports = router;
