const express = require('express');
const router = express.Router();
const promocionController = require('../controllers/promocion.controller');

router.post('/create', promocionController.crearPromocion);
router.get('/', promocionController.obtenerPromociones);
router.get('/:id', promocionController.obtenerPromocionPorId);
router.patch('/:id', promocionController.actualizarPromocion);
router.delete('/:id', promocionController.eliminarPromocion);

module.exports = router;
