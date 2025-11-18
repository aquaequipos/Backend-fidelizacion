const express = require('express');
const router = express.Router();
const { uploadMiddleware } = require('../utils/handle_storage');

router.post('/upload', uploadMiddleware.single('file'), (req, res) => {
  console.log('POST /upload recibido');
  console.log('req.file:', req.file);
  console.log('req.body:', req.body);
  
  if (!req.file) {
    console.log('ERROR: No se recibió archivo');
    return res.status(400).json({ error: 'No se recibió archivo' });
  }
  
  console.log('Archivo recibido:', req.file.filename);
  const response = {
    filename: req.file.filename,
    path: `/storage/${req.file.filename}`,
    url: `${req.protocol}://${req.get('host')}/storage/${req.file.filename}`
  };
  console.log('Respuesta enviada:', response);
  res.json(response);
});

module.exports = router;
