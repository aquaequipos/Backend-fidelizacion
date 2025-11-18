const Puntos = require('../models/puntos.model');
const Usuario = require('../models/usuario.model');
const ConfiguracionPuntos = require('../models/configuracion_puntos.model');
const Notificacion = require('../models/notificacion.model');
const { Op } = require('sequelize');
const fcmService = require('../services/fcm.service');

const crearPunto = async (req, res) => {
  try {
    const creado = await Puntos.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear punto', error: error.message });
  }
};

const obtenerPuntos = async (req, res) => {
  try {
    const puntos = await Puntos.findAll();
    res.json(puntos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener puntos', error: error.message });
  }
};

const obtenerPuntoPorId = async (req, res) => {
  try {
    const punto = await Puntos.findByPk(req.params.id);
    if (!punto) return res.status(404).json({ mensaje: 'Punto no encontrado' });
    res.json(punto);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener punto', error: error.message });
  }
};

const actualizarPunto = async (req, res) => {
  try {
    const punto = await Puntos.findByPk(req.params.id);
    if (!punto) return res.status(404).json({ mensaje: 'Punto no encontrado' });
    await punto.update(req.body);
    res.json({ mensaje: 'Punto actualizado', punto });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al actualizar punto', error: error.message });
  }
};

const eliminarPunto = async (req, res) => {
  try {
    const punto = await Puntos.findByPk(req.params.id);
    if (!punto) return res.status(404).json({ mensaje: 'Punto no encontrado' });
    await punto.destroy();
    res.json({ mensaje: 'Punto eliminado' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar punto', error: error.message });
  }
};

// Asignar puntos a un cliente por compra
const asignarPuntos = async (req, res) => {
  try {
    const { codigo_cliente, monto_quetzales, imagen_comprobante } = req.body;
    console.log('=== ASIGNAR PUNTOS ===');
    console.log('Body recibido:', req.body);
    console.log('codigo_cliente:', codigo_cliente);
    console.log('monto_quetzales:', monto_quetzales);
    console.log('imagen_comprobante:', imagen_comprobante ? 'Sí tiene imagen' : 'Sin imagen');

    if (!codigo_cliente || !monto_quetzales) {
      console.log('ERROR: Faltan datos');
      return res.status(400).json({ mensaje: 'Faltan datos: codigo_cliente y monto_quetzales' });
    }

    // Buscar cliente
    console.log('Buscando cliente con código:', codigo_cliente);
    const cliente = await Usuario.findOne({ where: { codigo_cliente } });
    if (!cliente) {
      console.log('ERROR: Cliente no encontrado');
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }
    console.log('Cliente encontrado:', cliente.nombre, '- ID:', cliente.id_usuario);

    // Obtener configuración de puntos más reciente
    const config = await ConfiguracionPuntos.findOne({
      order: [['fecha_vigencia', 'DESC']],
    });
    
    if (!config) {
      console.log('ERROR: Configuración de puntos no encontrada');
      return res.status(500).json({ mensaje: 'Configuración de puntos no encontrada' });
    }
    console.log('Configuración encontrada - Quetzales por punto:', config.puntos_por_quetzal);

    // Calcular puntos: monto / quetzales_por_punto (config.puntos_por_quetzal ahora es "quetzales por punto")
    // Ejemplo: 80 quetzales / 8 = 10 puntos
    const puntosAsignados = Math.floor(monto_quetzales / config.puntos_por_quetzal);
    console.log('Puntos calculados:', puntosAsignados);

    if (puntosAsignados <= 0) {
      console.log('ERROR: El monto no genera puntos suficientes');
      return res.status(400).json({ mensaje: 'El monto no genera puntos suficientes' });
    }

    // Crear registro de puntos con imagen del comprobante
    console.log('Creando registro de puntos...');
    const nuevoPunto = await Puntos.create({
      id_usuario: cliente.id_usuario,
      puntos: puntosAsignados,
      tipo: 'ACUMULACION',
      descripcion: `Compra por Q${monto_quetzales}`,
      imagen_comprobante: imagen_comprobante || null, // Guardar la URL de la imagen
    });
    console.log('Registro creado exitosamente:', nuevoPunto.id_punto);

    // Crear notificación en la base de datos
    const notificacion = await Notificacion.create({
      id_usuario: cliente.id_usuario,
      titulo: `🎉 ¡Ganaste ${puntosAsignados} puntos!`,
      mensaje: `Por tu compra de Q${monto_quetzales} en ${req.body.sucursal || 'nuestra tienda'}. ¡Sigue acumulando!`,
      leido: false,
    });
    console.log('📝 Notificación guardada en BD:', notificacion.id_notificacion);

    // Emitir evento de WebSocket para actualizar puntos en tiempo real
    if (global.io) {
      global.io.emit('puntosActualizados', {
        id_usuario: cliente.id_usuario,
        codigo_cliente: cliente.codigo_cliente,
        puntos_ganados: puntosAsignados,
        monto_quetzales: parseFloat(monto_quetzales),
        sucursal: req.body.sucursal || 'Tienda',
        fecha: new Date().toISOString(),
      });
      console.log('📡 Evento WebSocket emitido: puntosActualizados');
    }

    // Enviar notificación push si el cliente tiene FCM token
    if (cliente.fcm_token) {
      console.log('📲 Enviando notificación push...');
      await fcmService.notificarPuntosGanados(
        cliente.fcm_token,
        puntosAsignados,
        parseFloat(monto_quetzales),
        req.body.sucursal || 'Tienda'
      );
    } else {
      console.log('⚠️ Cliente no tiene FCM token registrado');
    }

    res.status(201).json({
      mensaje: 'Puntos asignados exitosamente',
      puntos_asignados: puntosAsignados,
      monto: monto_quetzales,
      cliente: cliente.nombre,
      registro: nuevoPunto,
    });
  } catch (error) {
    console.error('ERROR EN ASIGNAR PUNTOS:', error);
    res.status(500).json({ mensaje: 'Error al asignar puntos', error: error.message });
  }
};

// Obtener saldo total de puntos de un usuario
const obtenerSaldoPuntos = async (req, res) => {
  try {
    const { id_usuario, codigo_cliente } = req.query;
    console.log('=== OBTENER SALDO PUNTOS ===');
    console.log('Query params:', req.query);
    console.log('id_usuario:', id_usuario);
    console.log('codigo_cliente:', codigo_cliente);

    if (!id_usuario && !codigo_cliente) {
      console.log('ERROR: No se proporcionó id_usuario ni codigo_cliente');
      return res.status(400).json({ mensaje: 'Proporciona id_usuario o codigo_cliente' });
    }

    let usuario;
    if (codigo_cliente) {
      console.log('Buscando usuario por codigo_cliente:', codigo_cliente);
      usuario = await Usuario.findOne({ where: { codigo_cliente } });
      if (!usuario) {
        console.log('ERROR: Usuario no encontrado con ese código');
        return res.status(404).json({ mensaje: 'Usuario no encontrado' });
      }
      console.log('Usuario encontrado:', usuario.nombre, '- ID:', usuario.id_usuario);
    }

    const userId = id_usuario || usuario.id_usuario;
    console.log('ID de usuario para consultar puntos:', userId);

    // Sumar todos los puntos ganados
    const ganados = await Puntos.sum('puntos', {
      where: { id_usuario: userId, tipo: 'ACUMULACION' }
    }) || 0;
    console.log('Puntos ganados (ACUMULACION):', ganados);

    // Sumar todos los puntos usados/canjeados
    const usados = await Puntos.sum('puntos', {
      where: { id_usuario: userId, tipo: 'CANJE' }
    }) || 0;
    console.log('Puntos usados (CANJE):', usados);

    const saldo = ganados - usados;
    console.log('Saldo total:', saldo);

    res.json({
      saldo_total: saldo,
      puntos_ganados: ganados,
      puntos_usados: usados,
    });
  } catch (error) {
    console.error('ERROR EN OBTENER SALDO:', error);
    res.status(500).json({ mensaje: 'Error al obtener saldo de puntos', error: error.message });
  }
};

// Canjear puntos por un producto
const canjearProducto = async (req, res) => {
  try {
    const { codigo_cliente, id_producto } = req.body;
    console.log('=== CANJEAR PRODUCTO ===');
    console.log('Body recibido:', req.body);

    if (!codigo_cliente || !id_producto) {
      return res.status(400).json({ mensaje: 'Faltan datos: codigo_cliente y id_producto' });
    }

    // Buscar cliente
    const cliente = await Usuario.findOne({ where: { codigo_cliente } });
    if (!cliente) {
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }

    // Buscar producto
    const Producto = require('../models/producto.model');
    const producto = await Producto.findByPk(id_producto);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    if (!producto.disponible) {
      return res.status(400).json({ mensaje: 'Producto no disponible' });
    }

    // Verificar que el cliente tenga suficientes puntos
    const puntosGanados = await Puntos.sum('puntos', {
      where: { id_usuario: cliente.id_usuario, tipo: 'ACUMULACION' }
    }) || 0;

    const puntosUsados = await Puntos.sum('puntos', {
      where: { id_usuario: cliente.id_usuario, tipo: 'CANJE' }
    }) || 0;

    const saldoActual = puntosGanados - puntosUsados;

    console.log('Saldo del cliente:', saldoActual);
    console.log('Puntos requeridos:', producto.puntos_requeridos);

    if (saldoActual < producto.puntos_requeridos) {
      return res.status(400).json({ 
        mensaje: 'Puntos insuficientes',
        saldo: saldoActual,
        requeridos: producto.puntos_requeridos,
      });
    }

    // Crear registro de canje (puntos negativos)
    const canje = await Puntos.create({
      id_usuario: cliente.id_usuario,
      puntos: producto.puntos_requeridos,
      tipo: 'CANJE',
      descripcion: `Canje: ${producto.nombre}`,
    });

    // Crear notificación
    await Notificacion.create({
      id_usuario: cliente.id_usuario,
      titulo: `🎁 ¡Canjeaste ${producto.nombre}!`,
      mensaje: `Has canjeado ${producto.puntos_requeridos} puntos por ${producto.nombre}. ¡Disfrútalo!`,
      leido: false,
    });

    // Emitir evento WebSocket
    if (global.io) {
      global.io.emit('puntosActualizados', {
        id_usuario: cliente.id_usuario,
        codigo_cliente: cliente.codigo_cliente,
        puntos_canjeados: producto.puntos_requeridos,
        producto: producto.nombre,
      });
    }

    // Enviar notificación push si el cliente tiene FCM token
    if (cliente.fcm_token) {
      console.log('📲 Enviando notificación push de canje...');
      await fcmService.notificarProductoCanjeado(
        cliente.fcm_token,
        producto.nombre,
        producto.puntos_requeridos
      );
    }

    res.status(201).json({
      mensaje: 'Producto canjeado exitosamente',
      producto: producto.nombre,
      puntos_canjeados: producto.puntos_requeridos,
      saldo_nuevo: saldoActual - producto.puntos_requeridos,
      canje,
    });
  } catch (error) {
    console.error('ERROR EN CANJEAR PRODUCTO:', error);
    res.status(500).json({ mensaje: 'Error al canjear producto', error: error.message });
  }
};

// Aplicar descuento con puntos en compra
const aplicarDescuentoPuntos = async (req, res) => {
  try {
    const { codigo_cliente, puntos_a_usar, monto_compra } = req.body;
    const cajero_id = req.user?.id_usuario;

    console.log('=== APLICAR DESCUENTO CON PUNTOS ===');
    console.log('Cliente código:', codigo_cliente);
    console.log('Puntos a usar:', puntos_a_usar);
    console.log('Monto de compra:', monto_compra);

    if (!codigo_cliente || !puntos_a_usar || !monto_compra) {
      return res.status(400).json({ mensaje: 'Faltan datos requeridos' });
    }

    // Buscar cliente
    const cliente = await Usuario.findOne({ where: { codigo_cliente } });
    if (!cliente) {
      return res.status(404).json({ mensaje: 'Cliente no encontrado' });
    }

    // Obtener saldo actual (suma de acumulaciones menos canjes)
    const acumulaciones = await Puntos.sum('puntos', {
      where: {
        id_usuario: cliente.id_usuario,
        tipo: 'ACUMULACION',
      },
    }) || 0;

    const canjes = await Puntos.sum('puntos', {
      where: {
        id_usuario: cliente.id_usuario,
        tipo: 'CANJE',
      },
    }) || 0;

    const saldoActual = acumulaciones - canjes;

    if (saldoActual < puntos_a_usar) {
      return res.status(400).json({
        mensaje: 'Puntos insuficientes',
        saldo_actual: saldoActual,
        puntos_solicitados: puntos_a_usar,
      });
    }

    // Obtener configuración para calcular equivalencia
    const config = await ConfiguracionPuntos.findOne({
      order: [['fecha_vigencia', 'DESC']],
    });

    if (!config) {
      return res.status(500).json({ mensaje: 'Configuración de puntos no encontrada' });
    }

    // Calcular descuento en quetzales (inverso de la conversión)
    // Si 1 quetzal = X puntos, entonces 1 punto = 1/X quetzales
    const descuentoQuetzales = puntos_a_usar / config.puntos_por_quetzal;

    if (descuentoQuetzales > monto_compra) {
      return res.status(400).json({
        mensaje: 'El descuento excede el monto de la compra',
        descuento_calculado: descuentoQuetzales.toFixed(2),
        monto_compra: monto_compra,
      });
    }

    // Registrar descuento como CANJE
    const puntoDescuento = await Puntos.create({
      id_usuario: cliente.id_usuario,
      tipo: 'CANJE',
      puntos: puntos_a_usar,
      descripcion: `Descuento aplicado en compra - Q${descuentoQuetzales.toFixed(2)} (Monto compra: Q${monto_compra})`,
      id_sucursal: req.body.id_sucursal || null,
    });

    const nuevoSaldo = saldoActual - puntos_a_usar;
    const montoFinal = monto_compra - descuentoQuetzales;

    console.log('✅ Descuento aplicado');
    console.log('Puntos usados:', puntos_a_usar);
    console.log('Descuento:', descuentoQuetzales.toFixed(2));
    console.log('Nuevo saldo:', nuevoSaldo);

    // Emitir evento WebSocket
    if (global.io) {
      global.io.emit('puntosActualizados', {
        codigo_cliente,
        tipo: 'DESCUENTO',
        puntos: puntos_a_usar,
        descuento_quetzales: descuentoQuetzales,
      });
    }

    // Crear notificación para el cliente
    await Notificacion.create({
      id_usuario: cliente.id_usuario,
      titulo: '💳 Descuento Aplicado',
      mensaje: `Has usado ${puntos_a_usar} puntos para obtener Q${descuentoQuetzales.toFixed(2)} de descuento en tu compra`,
      leido: false,
    });

    // Enviar notificación push si el cliente tiene FCM token
    if (cliente.fcm_token) {
      console.log('📲 Enviando notificación push de descuento...');
      await fcmService.notificarDescuentoAplicado(
        cliente.fcm_token,
        puntos_a_usar,
        parseFloat(descuentoQuetzales.toFixed(2))
      );
    }

    res.status(200).json({
      mensaje: 'Descuento aplicado exitosamente',
      puntos_usados: puntos_a_usar,
      descuento_quetzales: parseFloat(descuentoQuetzales.toFixed(2)),
      monto_original: parseFloat(monto_compra),
      monto_final: parseFloat(montoFinal.toFixed(2)),
      saldo_puntos_nuevo: nuevoSaldo,
      equivalencia: `1 punto = Q${(1 / config.puntos_por_quetzal).toFixed(4)}`,
    });
  } catch (error) {
    console.error('ERROR AL APLICAR DESCUENTO:', error);
    res.status(500).json({ mensaje: 'Error al aplicar descuento', error: error.message });
  }
};

module.exports = {
  crearPunto,
  obtenerPuntos,
  obtenerPuntoPorId,
  actualizarPunto,
  eliminarPunto,
  asignarPuntos,
  obtenerSaldoPuntos,
  canjearProducto,
  aplicarDescuentoPuntos,
};
