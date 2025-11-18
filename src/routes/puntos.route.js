const express = require('express');
const router = express.Router();
const { Puntos } = require('../models/relaciones');
const puntosController = require('../controllers/puntos.controller');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken');

// Ruta para asignar puntos (CAJERO)
router.post('/asignar', verifyFirebaseToken, puntosController.asignarPuntos);

// Ruta para canjear producto (CAJERO)
router.post('/canjear', verifyFirebaseToken, puntosController.canjearProducto);

// Ruta para aplicar descuento con puntos (CAJERO)
router.post('/descuento', verifyFirebaseToken, puntosController.aplicarDescuentoPuntos);

// Ruta para obtener saldo de puntos de un usuario
router.get('/saldo', verifyFirebaseToken, puntosController.obtenerSaldoPuntos);

router.get('/', async (req, res) => {
  try { const items = await Puntos.findAll(); res.json(items); } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try { const item = await Puntos.findByPk(req.params.id); if (!item) return res.status(404).json({ error: 'Not found' }); res.json(item); } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', verifyFirebaseToken, async (req, res) => {
  try {
    // prefer using authenticated user id if not provided
    if (!req.body.id_usuario && req.user) req.body.id_usuario = req.user.id_usuario;
    const created = await Puntos.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const item = await Puntos.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    await item.update(req.body);
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', verifyFirebaseToken, async (req, res) => {
  try {
    const item = await Puntos.findByPk(req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    await item.destroy();
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
