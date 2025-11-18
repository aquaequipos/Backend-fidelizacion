const express = require('express');
const router = express.Router();
const noticiaController = require('../controllers/noticia.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');
const requireRole = require('../middlewares/requireRole');

// Rutas públicas (cualquier usuario autenticado)
router.get('/', verifyFirebaseToken, noticiaController.obtenerNoticias);
router.get('/:id', verifyFirebaseToken, noticiaController.obtenerNoticiaPorId);

// Rutas solo para ADMIN
router.get('/admin/todas', verifyFirebaseToken, requireRole('ADMIN'), noticiaController.obtenerTodasNoticias);
router.post('/', verifyFirebaseToken, requireRole('ADMIN'), noticiaController.crearNoticia);
router.patch('/:id', verifyFirebaseToken, requireRole('ADMIN'), noticiaController.actualizarNoticia);
router.delete('/:id', verifyFirebaseToken, requireRole('ADMIN'), noticiaController.eliminarNoticia);
router.delete('/:id/permanente', verifyFirebaseToken, requireRole('ADMIN'), noticiaController.eliminarPermanentemente);

module.exports = router;
