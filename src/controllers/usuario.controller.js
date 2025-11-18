const Usuario = require('../models/usuario.model');
const { Op } = require('sequelize');
const admin = require('../config/firebaseAdmin');

// Crear usuario
const crearUsuario = async (req, res) => {
  try {
    const creado = await Usuario.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear usuario', error: error.message });
  }
};

// Obtener todos los usuarios desde Firebase Authentication
const obtenerUsuarios = async (req, res) => {
  try {
    // Obtener usuarios de Firebase Auth
    const listUsersResult = await admin.auth().listUsers();
    const firebaseUsers = listUsersResult.users;

    // Obtener datos adicionales de la BD (codigo_cliente)
    const usuariosBD = await Usuario.findAll();
    
    // Crear mapa de usuarios por firebase_uid
    const usuariosBDMap = {};
    usuariosBD.forEach(u => {
      if (u.firebase_uid) {
        usuariosBDMap[u.firebase_uid] = u;
      }
    });

    // Combinar datos de Firebase con BD
    const usuariosCombinados = firebaseUsers.map(firebaseUser => {
      const usuarioBD = usuariosBDMap[firebaseUser.uid];
      
      // Obtener rol desde custom claims de Firebase
      const rol = firebaseUser.customClaims?.role || 'CLIENTE';
      
      return {
        id_usuario: usuarioBD?.id_usuario || null,
        firebase_uid: firebaseUser.uid,
        nombre: firebaseUser.displayName || 'Sin nombre',
        correo: firebaseUser.email,
        photoUrl: firebaseUser.photoURL || null,
        rol: rol, // Rol desde Firebase custom claims
        codigo_cliente: usuarioBD?.codigo_cliente || null,
        estado: usuarioBD?.estado ?? true,
        emailVerified: firebaseUser.emailVerified,
        createdAt: firebaseUser.metadata.creationTime,
        lastSignIn: firebaseUser.metadata.lastSignInTime,
      };
    });

    res.json(usuariosCombinados);
  } catch (error) {
    console.error('Error al obtener usuarios de Firebase:', error);
    res.status(500).json({ mensaje: 'Error al obtener usuarios', error: error.message });
  }
};

// Obtener por ID
const obtenerUsuarioPorId = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener usuario', error: error.message });
  }
};

// Actualizar (patch) - Actualiza en BD y en Firebase custom claims
const actualizarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    
    // Actualizar en BD
    await usuario.update(req.body);
    
    // Si se actualizó el rol y existe firebase_uid, actualizar custom claims
    if (req.body.rol && usuario.firebase_uid) {
      try {
        await admin.auth().setCustomUserClaims(usuario.firebase_uid, {
          role: req.body.rol
        });
        console.log(`✅ Custom claim 'role' actualizado a '${req.body.rol}' para UID: ${usuario.firebase_uid}`);
      } catch (firebaseError) {
        console.error('Error al actualizar custom claims en Firebase:', firebaseError);
        // No fallar la petición, solo log del error
      }
    }
    
    res.json({ mensaje: 'Usuario actualizado', usuario });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar usuario', error: error.message });
  }
};

// Eliminar (soft delete if you prefer, here hard delete)
const eliminarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    await usuario.destroy();
    res.json({ mensaje: 'Usuario eliminado' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar usuario', error: error.message });
  }
};

// Buscar cliente por código, email o firebase_uid
const buscarCliente = async (req, res) => {
  try {
    const { codigo, email, uid } = req.query;
    
    if (!codigo && !email && !uid) {
      return res.status(400).json({ mensaje: 'Proporciona código, email o uid' });
    }

    let usuario = null;

    if (codigo) {
      usuario = await Usuario.findOne({ where: { codigo_cliente: codigo } });
    } else if (email) {
      usuario = await Usuario.findOne({ where: { correo: email } });
    } else if (uid) {
      usuario = await Usuario.findOne({ where: { firebase_uid: uid } });
    }

    if (!usuario) {
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }

    res.json(usuario);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al buscar cliente', error: error.message });
  }
};

// Actualizar FCM token del usuario
const actualizarFcmToken = async (req, res) => {
  try {
    const { firebase_uid, fcm_token } = req.body;
    
    if (!firebase_uid) {
      return res.status(400).json({ mensaje: 'firebase_uid es requerido' });
    }

    if (!fcm_token) {
      return res.status(400).json({ mensaje: 'fcm_token es requerido' });
    }

    const usuario = await Usuario.findOne({ where: { firebase_uid } });
    
    if (!usuario) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    await usuario.update({ fcm_token });
    
    res.json({ 
      mensaje: 'FCM token actualizado exitosamente',
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        fcm_token: usuario.fcm_token
      }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar FCM token', error: error.message });
  }
};

module.exports = {
  crearUsuario,
  obtenerUsuarios,
  obtenerUsuarioPorId,
  actualizarUsuario,
  eliminarUsuario,
  buscarCliente,
  actualizarFcmToken,
};
