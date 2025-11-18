const express = require('express');
const router = express.Router();
const canjeController = require('../controllers/canje.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');

router.post('/create', verifyFirebaseToken, canjeController.crearCanje);
router.get('/', canjeController.obtenerCanjes);
router.get('/:id', canjeController.obtenerCanjePorId);
router.patch('/:id', verifyFirebaseToken, canjeController.actualizarCanje);
router.delete('/:id', verifyFirebaseToken, canjeController.eliminarCanje);

module.exports = router;
