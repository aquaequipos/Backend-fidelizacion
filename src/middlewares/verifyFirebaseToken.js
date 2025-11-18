const admin = require('../config/firebaseAdmin');
const Usuario = require('../models/usuario.model');

// Middleware to verify Firebase ID token from Authorization: Bearer <token>
module.exports = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const match = authHeader.match(/^Bearer (.+)$/);
    if (!match) return res.status(401).json({ message: 'No token provided' });
    const idToken = match[1];

    const decoded = await admin.auth().verifyIdToken(idToken);
    if (!decoded) return res.status(401).json({ message: 'Invalid token' });

    // Attach firebase decoded token on request
    req.firebase = decoded;

    // Try to find the user in DB by firebase_uid, otherwise try by email
    let usuario = null;
    try {
      usuario = await Usuario.findOne({ where: { firebase_uid: decoded.uid } });
      if (!usuario && decoded.email) {
        usuario = await Usuario.findOne({ where: { correo: decoded.email } });
        if (usuario) {
          // link account
          await usuario.update({ firebase_uid: decoded.uid });
        }
      }
      if (!usuario) {
        // create minimal user record
        usuario = await Usuario.create({ nombre: decoded.name || (decoded.email ? decoded.email.split('@')[0] : 'Usuario'), correo: decoded.email, firebase_uid: decoded.uid });
      }
    } catch (err) {
      console.error('DB error while finding/creating user for firebase token', err);
      return res.status(500).json({ message: 'Server error' });
    }

    // attach DB user
    req.user = usuario;
    return next();
  } catch (err) {
    console.error('verifyFirebaseToken error', err);
    return res.status(401).json({ message: 'Invalid token' });
  }
};
