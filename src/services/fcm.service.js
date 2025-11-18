const admin = require('../config/firebaseAdmin');

/**
 * Envía una notificación push a través de Firebase Cloud Messaging
 * @param {string} fcmToken - Token FCM del dispositivo
 * @param {string} title - Título de la notificación
 * @param {string} body - Cuerpo de la notificación
 * @param {object} data - Datos adicionales (opcional)
 * @returns {Promise<string>} - ID del mensaje enviado
 */
const enviarNotificacionPush = async (fcmToken, title, body, data = {}) => {
  try {
    if (!fcmToken) {
      console.warn('⚠️ No se proporcionó FCM token, notificación no enviada');
      return null;
    }

    const message = {
      notification: {
        title,
        body,
      },
      data: {
        ...data,
        // Convertir todos los valores a string (requerido por FCM)
        click_action: 'FLUTTER_NOTIFICATION_CLICK',
      },
      token: fcmToken,
      // Configuración para Android
      android: {
        priority: 'high',
        notification: {
          channelId: data.tipo === 'DESCUENTO' ? 'descuento_channel' : 'puntos_channel',
          sound: 'default',
          priority: 'high',
        },
      },
      // Configuración para iOS
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    const response = await admin.messaging().send(message);
    console.log('✅ Notificación push enviada exitosamente:', response);
    return response;
  } catch (error) {
    console.error('❌ Error al enviar notificación push:', error.message);
    // No lanzar error para no interrumpir el flujo principal
    return null;
  }
};

/**
 * Envía notificación de puntos ganados
 * @param {string} fcmToken - Token FCM del dispositivo
 * @param {number} puntos - Puntos ganados
 * @param {number} monto - Monto de la compra
 * @param {string} sucursal - Nombre de la sucursal
 */
const notificarPuntosGanados = async (fcmToken, puntos, monto, sucursal) => {
  const title = '🎉 ¡Felicidades! Ganaste puntos';
  const body = `Ganaste ${puntos} puntos por tu compra de Q${monto.toFixed(2)} en ${sucursal}`;
  
  return await enviarNotificacionPush(fcmToken, title, body, {
    tipo: 'PUNTOS_GANADOS',
    puntos: puntos.toString(),
    monto: monto.toString(),
    sucursal,
  });
};

/**
 * Envía notificación de descuento aplicado
 * @param {string} fcmToken - Token FCM del dispositivo
 * @param {number} puntosUsados - Puntos usados
 * @param {number} descuento - Descuento en quetzales
 */
const notificarDescuentoAplicado = async (fcmToken, puntosUsados, descuento) => {
  const title = '💳 ¡Descuento Aplicado!';
  const body = `Usaste ${puntosUsados} puntos = Q${descuento.toFixed(2)} de descuento`;
  
  return await enviarNotificacionPush(fcmToken, title, body, {
    tipo: 'DESCUENTO',
    puntos: puntosUsados.toString(),
    descuento: descuento.toString(),
  });
};

/**
 * Envía notificación de producto canjeado
 * @param {string} fcmToken - Token FCM del dispositivo
 * @param {string} nombreProducto - Nombre del producto
 * @param {number} puntosUsados - Puntos usados
 */
const notificarProductoCanjeado = async (fcmToken, nombreProducto, puntosUsados) => {
  const title = '🎁 ¡Producto Canjeado!';
  const body = `Canjeaste "${nombreProducto}" por ${puntosUsados} puntos`;
  
  return await enviarNotificacionPush(fcmToken, title, body, {
    tipo: 'CANJE_PRODUCTO',
    producto: nombreProducto,
    puntos: puntosUsados.toString(),
  });
};

module.exports = {
  enviarNotificacionPush,
  notificarPuntosGanados,
  notificarDescuentoAplicado,
  notificarProductoCanjeado,
};
