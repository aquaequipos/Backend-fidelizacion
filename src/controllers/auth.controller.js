const admin = require('../config/firebaseAdmin');
const Usuario = require('../models/usuario.model');
const { generarCodigoCliente } = require('../utils/codigo_generator');

const loginWithFirebase = async (req, res) => {
  const { idToken } = req.body;
  console.log('POST /login recibido, idToken:', idToken);
  if (!idToken) return res.status(400).json({ message: 'idToken required' });
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    console.log('Token decodificado:', decoded);
    let usuario = await Usuario.findOne({ where: { firebase_uid: decoded.uid } });
    if (!usuario) {
      // Generar código único
      let codigoCliente;
      let codigoExiste = true;
      while (codigoExiste) {
        codigoCliente = generarCodigoCliente();
        const usuarioConCodigo = await Usuario.findOne({ where: { codigo_cliente: codigoCliente } });
        codigoExiste = !!usuarioConCodigo;
      }
      
      usuario = await Usuario.create({
        nombre: decoded.name || (decoded.email ? decoded.email.split('@')[0] : 'Usuario'),
        correo: decoded.email,
        foto_perfil: decoded.picture || null,
        firebase_uid: decoded.uid,
        codigo_cliente: codigoCliente
      });
      console.log('Usuario creado en BD:', usuario.toJSON());
    } else {
      // Si el usuario existe pero no tiene código, asignarlo
      if (!usuario.codigo_cliente) {
        let codigoCliente;
        let codigoExiste = true;
        while (codigoExiste) {
          codigoCliente = generarCodigoCliente();
          const usuarioConCodigo = await Usuario.findOne({ where: { codigo_cliente: codigoCliente } });
          codigoExiste = !!usuarioConCodigo;
        }
        await usuario.update({ codigo_cliente: codigoCliente });
      }
      console.log('Usuario ya existe en BD:', usuario.toJSON());
    }
    res.json(usuario);
  } catch (err) {
    console.error('Firebase token verification failed', err);
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = { loginWithFirebase };
