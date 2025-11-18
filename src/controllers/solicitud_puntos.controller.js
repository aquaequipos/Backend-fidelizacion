const SolicitudPuntos = require('../models/solicitud_puntos.model');
const Usuario = require('../models/usuario.model');
const Puntos = require('../models/puntos.model');
const Notificacion = require('../models/notificacion.model');
const ConfiguracionPuntos = require('../models/configuracion_puntos.model');

// Crear solicitud de puntos (CAJERO)
const crearSolicitud = async (req, res) => {
  try {
    const { codigo_cliente, monto_quetzales, imagen_comprobante, sucursal } = req.body;
    const cajero_id = req.user?.id_usuario; // ID del cajero autenticado

    console.log('=== CREAR SOLICITUD DE PUNTOS ===');
    console.log('Cajero ID:', cajero_id);
    console.log('Cliente código:', codigo_cliente);
    console.log('Monto:', monto_quetzales);

    if (!codigo_cliente || !monto_quetzales) {
      return res.status(400).json({ mensaje: 'Faltan datos requeridos' });
    }

    // Buscar cliente
    const cliente = await Usuario.findOne({ where: { codigo_cliente } });
    if (!cliente) {
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }

    // Obtener configuración de puntos
    const config = await ConfiguracionPuntos.findOne({
      order: [['fecha_vigencia', 'DESC']],
    });

    if (!config) {
      return res.status(500).json({ mensaje: 'Configuración de puntos no encontrada' });
    }

    // Calcular puntos
    const puntosCalculados = Math.floor(monto_quetzales / config.puntos_por_quetzal);

    if (puntosCalculados <= 0) {
      return res.status(400).json({ mensaje: 'El monto no genera puntos suficientes' });
    }

    // Crear solicitud
    const solicitud = await SolicitudPuntos.create({
      id_usuario_cliente: cliente.id_usuario,
      id_usuario_cajero: cajero_id,
      codigo_cliente,
      monto_quetzales,
      puntos_calculados: puntosCalculados,
      imagen_comprobante,
      sucursal: sucursal || 'Sucursal Central',
      estado: 'PENDIENTE',
    });

    console.log('✅ Solicitud creada:', solicitud.id_solicitud);

    // Obtener todos los ADMIN
    const admins = await Usuario.findAll({
      where: { rol: 'ADMIN' }
    });

    console.log(`📧 Enviando notificaciones a ${admins.length} administradores`);

    // Crear notificaciones para todos los ADMIN
    const notificacionesPromises = admins.map(admin =>
      Notificacion.create({
        id_usuario: admin.id_usuario,
        titulo: '🔔 Nueva solicitud de puntos',
        mensaje: `El cajero ${req.user?.nombre || 'Cajero'} solicita asignar ${puntosCalculados} puntos a ${cliente.nombre} por una compra de Q${monto_quetzales}`,
        leido: false,
      })
    );

    await Promise.all(notificacionesPromises);

    // Emitir evento WebSocket a los ADMIN
    if (global.io) {
      global.io.emit('nuevaSolicitudPuntos', {
        id_solicitud: solicitud.id_solicitud,
        cliente: cliente.nombre,
        puntos: puntosCalculados,
        monto: parseFloat(monto_quetzales),
        cajero: req.user?.nombre || 'Cajero',
        fecha: solicitud.fecha_solicitud,
      });
      console.log('📡 Evento WebSocket emitido');
    }

    res.status(201).json({
      mensaje: 'Solicitud creada exitosamente. Esperando aprobación del administrador.',
      solicitud: {
        id_solicitud: solicitud.id_solicitud,
        puntos_calculados: puntosCalculados,
        estado: solicitud.estado,
      },
    });
  } catch (error) {
    console.error('Error al crear solicitud:', error);
    res.status(500).json({ mensaje: 'Error al crear solicitud', error: error.message });
  }
};

// Obtener solicitudes pendientes (ADMIN)
const obtenerSolicitudesPendientes = async (req, res) => {
  try {
    const solicitudes = await SolicitudPuntos.findAll({
      where: { estado: 'PENDIENTE' },
      include: [
        {
          model: Usuario,
          as: 'cliente',
          attributes: ['nombre', 'correo', 'codigo_cliente'],
        },
        {
          model: Usuario,
          as: 'cajero',
          attributes: ['nombre', 'correo'],
        },
      ],
      order: [['fecha_solicitud', 'DESC']],
    });

    res.json({ solicitudes });
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({ mensaje: 'Error al obtener solicitudes', error: error.message });
  }
};

// Obtener todas las solicitudes (ADMIN) - con filtros
const obtenerTodasSolicitudes = async (req, res) => {
  try {
    const { estado } = req.query;
    const where = estado ? { estado } : {};

    const solicitudes = await SolicitudPuntos.findAll({
      where,
      include: [
        {
          model: Usuario,
          as: 'cliente',
          attributes: ['nombre', 'correo', 'codigo_cliente'],
        },
        {
          model: Usuario,
          as: 'cajero',
          attributes: ['nombre', 'correo'],
        },
        {
          model: Usuario,
          as: 'revisor',
          attributes: ['nombre', 'correo'],
        },
      ],
      order: [['fecha_solicitud', 'DESC']],
    });

    res.json({ solicitudes });
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({ mensaje: 'Error al obtener solicitudes', error: error.message });
  }
};

// Aprobar solicitud (ADMIN)
const aprobarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const admin_id = req.user?.id_usuario;

    console.log('=== APROBAR SOLICITUD ===');
    console.log('ID Solicitud:', id);
    console.log('Admin ID:', admin_id);

    const solicitud = await SolicitudPuntos.findByPk(id, {
      include: [
        { model: Usuario, as: 'cliente' },
        { model: Usuario, as: 'cajero' },
      ],
    });

    if (!solicitud) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }

    if (solicitud.estado !== 'PENDIENTE') {
      return res.status(400).json({ mensaje: 'La solicitud ya fue procesada' });
    }

    // Crear registro de puntos
    const nuevoPunto = await Puntos.create({
      id_usuario: solicitud.id_usuario_cliente,
      puntos: solicitud.puntos_calculados,
      tipo: 'ACUMULACION',
      descripcion: `Compra por Q${solicitud.monto_quetzales} (Aprobada)`,
      imagen_comprobante: solicitud.imagen_comprobante,
      id_solicitud: solicitud.id_solicitud,
      aprobado_por: admin_id,
    });

    // Actualizar solicitud
    await solicitud.update({
      estado: 'APROBADA',
      fecha_respuesta: new Date(),
      id_usuario_revisor: admin_id,
      id_punto_generado: nuevoPunto.id_punto,
    });

    // Notificar al cliente
    await Notificacion.create({
      id_usuario: solicitud.id_usuario_cliente,
      titulo: `🎉 ¡Ganaste ${solicitud.puntos_calculados} puntos!`,
      mensaje: `Tu compra de Q${solicitud.monto_quetzales} en ${solicitud.sucursal} fue aprobada. ¡Sigue acumulando!`,
      leido: false,
    });

    // Notificar al cajero
    await Notificacion.create({
      id_usuario: solicitud.id_usuario_cajero,
      titulo: '✅ Solicitud aprobada',
      mensaje: `Tu solicitud de ${solicitud.puntos_calculados} puntos para ${solicitud.cliente.nombre} fue aprobada.`,
      leido: false,
    });

    // Emitir evento WebSocket al cliente
    if (global.io) {
      global.io.emit('puntosActualizados', {
        id_usuario: solicitud.id_usuario_cliente,
        codigo_cliente: solicitud.codigo_cliente,
        puntos_ganados: solicitud.puntos_calculados,
        monto_quetzales: parseFloat(solicitud.monto_quetzales),
        sucursal: solicitud.sucursal,
        fecha: new Date().toISOString(),
      });
      console.log('📡 Evento WebSocket emitido');
    }

    res.json({
      mensaje: 'Solicitud aprobada exitosamente',
      solicitud,
      punto_creado: nuevoPunto,
    });
  } catch (error) {
    console.error('Error al aprobar solicitud:', error);
    res.status(500).json({ mensaje: 'Error al aprobar solicitud', error: error.message });
  }
};

// Rechazar solicitud (ADMIN)
const rechazarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;
    const admin_id = req.user?.id_usuario;

    console.log('=== RECHAZAR SOLICITUD ===');
    console.log('ID Solicitud:', id);
    console.log('Admin ID:', admin_id);
    console.log('Motivo:', motivo);

    const solicitud = await SolicitudPuntos.findByPk(id, {
      include: [
        { model: Usuario, as: 'cliente' },
        { model: Usuario, as: 'cajero' },
      ],
    });

    if (!solicitud) {
      return res.status(404).json({ mensaje: 'Solicitud no encontrada' });
    }

    if (solicitud.estado !== 'PENDIENTE') {
      return res.status(400).json({ mensaje: 'La solicitud ya fue procesada' });
    }

    // Actualizar solicitud
    await solicitud.update({
      estado: 'RECHAZADA',
      fecha_respuesta: new Date(),
      id_usuario_revisor: admin_id,
      motivo_rechazo: motivo || 'Sin motivo especificado',
    });

    // Notificar al cajero
    await Notificacion.create({
      id_usuario: solicitud.id_usuario_cajero,
      titulo: '❌ Solicitud rechazada',
      mensaje: `Tu solicitud de ${solicitud.puntos_calculados} puntos para ${solicitud.cliente.nombre} fue rechazada. Motivo: ${motivo || 'No especificado'}`,
      leido: false,
    });

    res.json({
      mensaje: 'Solicitud rechazada',
      solicitud,
    });
  } catch (error) {
    console.error('Error al rechazar solicitud:', error);
    res.status(500).json({ mensaje: 'Error al rechazar solicitud', error: error.message });
  }
};

module.exports = {
  crearSolicitud,
  obtenerSolicitudesPendientes,
  obtenerTodasSolicitudes,
  aprobarSolicitud,
  rechazarSolicitud,
};
