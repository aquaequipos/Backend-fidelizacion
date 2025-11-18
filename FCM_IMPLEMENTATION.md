# Implementación de Firebase Cloud Messaging (FCM)

## ✅ Cambios Realizados en Backend

### 1. Modelo de Usuario (`src/models/usuario.model.js`)

- ✅ Agregado campo `fcm_token` (VARCHAR 255) para almacenar el token FCM del dispositivo

### 2. Controlador de Usuario (`src/controllers/usuario.controller.js`)

- ✅ Nuevo método `actualizarFcmToken` para recibir y guardar tokens FCM
- Endpoint: `POST /api/usuario/fcm-token`
- Body: `{ firebase_uid: string, fcm_token: string }`

### 3. Rutas de Usuario (`src/routes/usuario.route.js`)

- ✅ Agregada ruta `POST /fcm-token` para actualizar tokens

### 4. Servicio FCM (`src/services/fcm.service.js`) - NUEVO ARCHIVO

Funciones creadas:

- `enviarNotificacionPush(fcmToken, title, body, data)` - Función genérica
- `notificarPuntosGanados(fcmToken, puntos, monto, sucursal)` - Para puntos ganados
- `notificarDescuentoAplicado(fcmToken, puntosUsados, descuento)` - Para descuentos
- `notificarProductoCanjeado(fcmToken, nombreProducto, puntosUsados)` - Para canjes

Características:

- ✅ Manejo de errores sin interrumpir flujo principal
- ✅ Configuración específica para Android (canales de notificación)
- ✅ Configuración específica para iOS (sonidos, badges)
- ✅ Conversión de datos a string (requerido por FCM)
- ✅ Logs detallados para debugging

### 5. Controlador de Puntos (`src/controllers/puntos.controller.js`)

Actualizaciones:

- ✅ Import del servicio FCM
- ✅ `asignarPuntos()`: Envía notificación push cuando se asignan puntos
- ✅ `canjearProducto()`: Envía notificación push cuando se canjea producto
- ✅ `aplicarDescuentoPuntos()`: Envía notificación push cuando se aplica descuento

Comportamiento:

- Solo envía notificación si `cliente.fcm_token` existe
- No interrumpe el flujo si el envío falla
- Mantiene WebSocket para usuarios con app abierta
- Agrega FCM para usuarios con app cerrada

---

## 📱 Próximos Pasos en Flutter

### 1. Agregar Dependencia

```yaml
# pubspec.yaml
dependencies:
  firebase_messaging: ^14.7.9
```

### 2. Configurar Permisos

**Android** (`android/app/src/main/AndroidManifest.xml`):

```xml
<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
```

**iOS** (`ios/Runner/Info.plist`):

```xml
<key>UIBackgroundModes</key>
<array>
  <string>remote-notification</string>
</array>
```

### 3. Crear Servicio FCM Flutter

```dart
// lib/services/fcm_service.dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'api_service.dart';

class FcmService {
  static final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  
  // Inicializar y solicitar permisos
  static Future<void> initialize(String firebaseUid) async {
    // Solicitar permisos (iOS principalmente)
    NotificationSettings settings = await _messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );
    
    if (settings.authorizationStatus == AuthorizationStatus.authorized) {
      // Obtener token FCM
      String? token = await _messaging.getToken();
      
      if (token != null) {
        print('✅ FCM Token obtenido: $token');
        
        // Enviar token al backend
        await _enviarTokenAlBackend(firebaseUid, token);
      }
      
      // Escuchar cambios de token
      _messaging.onTokenRefresh.listen((newToken) {
        _enviarTokenAlBackend(firebaseUid, newToken);
      });
      
      // Configurar handlers
      _configurarHandlers();
    }
  }
  
  static Future<void> _enviarTokenAlBackend(String firebaseUid, String token) async {
    try {
      final res = await ApiService.post('/usuario/fcm-token', {
        'firebase_uid': firebaseUid,
        'fcm_token': token,
      });
      
      if (res.statusCode == 200) {
        print('✅ Token FCM enviado al backend');
      }
    } catch (e) {
      print('❌ Error al enviar token: $e');
    }
  }
  
  static void _configurarHandlers() {
    // App en primer plano
    FirebaseMessaging.onMessage.listen((RemoteMessage message) {
      print('📩 Mensaje recibido (app abierta): ${message.notification?.title}');
      
      // Mostrar notificación local
      NotificationService.mostrarNotificacion(
        title: message.notification?.title ?? '',
        body: message.notification?.body ?? '',
        data: message.data,
      );
    });
    
    // App en segundo plano - se abre al tocar notificación
    FirebaseMessaging.onMessageOpenedApp.listen((RemoteMessage message) {
      print('📩 Notificación tocada: ${message.notification?.title}');
      // Navegar a pantalla específica según message.data
    });
  }
}

// Handler para notificaciones en segundo plano (fuera de la clase)
@pragma('vm:entry-point')
Future<void> firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp();
  print('📩 Mensaje en segundo plano: ${message.notification?.title}');
}
```

### 4. Inicializar en main.dart

```dart
import 'package:firebase_messaging/firebase_messaging.dart';
import 'services/fcm_service.dart';

// Registrar handler de segundo plano FUERA de main()
@pragma('vm:entry-point')
Future<void> _firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp();
  print('📩 Mensaje en segundo plano: ${message.notification?.title}');
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
  
  // Registrar handler de segundo plano
  FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);
  
  runApp(MyApp());
}
```

### 5. Llamar al Login/Home

```dart
// Después del login exitoso
final firebaseUid = FirebaseAuth.instance.currentUser?.uid;
if (firebaseUid != null) {
  await FcmService.initialize(firebaseUid);
}
```

---

## 🔄 Flujo Completo

### 1. Usuario Abre App

1. Flutter solicita permisos de notificación
2. Obtiene FCM token del dispositivo
3. Envía token a backend: `POST /api/usuario/fcm-token`
4. Backend guarda token en tabla Usuario

### 2. Se Asignan Puntos

1. Cajero/Admin asigna puntos
2. Backend crea registro en tabla Puntos
3. Backend emite WebSocket (para app abierta)
4. **Backend envía notificación FCM** (para app cerrada)
5. Usuario recibe notificación aunque app esté cerrada

### 3. Tipos de Notificaciones

- **Puntos Ganados**: "🎉 ¡Ganaste X puntos por tu compra de QX.XX!"
- **Descuento Aplicado**: "💳 Usaste X puntos = QX.XX de descuento"
- **Producto Canjeado**: "🎁 Canjeaste [Producto] por X puntos"

---

## 🧪 Testing

### Verificar Token Guardado

```sql
SELECT codigo_cliente, nombre, fcm_token 
FROM Usuario 
WHERE fcm_token IS NOT NULL;
```

### Enviar Notificación de Prueba (Node.js)

```javascript
const admin = require('./src/config/firebaseAdmin');

const testNotification = async (fcmToken) => {
  const message = {
    notification: {
      title: '🧪 Test',
      body: 'Notificación de prueba FCM',
    },
    token: fcmToken,
  };
  
  const response = await admin.messaging().send(message);
  console.log('Enviado:', response);
};

testNotification('TOKEN_DEL_DISPOSITIVO');
```

---

## 📊 Ventajas de la Implementación

### WebSocket (Ya existente)

- ✅ Actualización en tiempo real
- ✅ Bajo latency
- ❌ Solo funciona con app abierta
- ❌ Se desconecta si app se cierra

### FCM (Nuevo)

- ✅ Funciona con app cerrada
- ✅ Funciona en segundo plano
- ✅ Persistente después de reiniciar dispositivo
- ✅ Sistema de notificaciones profesional
- ❌ Latency ligeramente mayor

### Sistema Híbrido (WebSocket + FCM)

- ✅ **App abierta**: WebSocket = actualización instantánea
- ✅ **App cerrada/segundo plano**: FCM = notificación push
- ✅ **Redundancia**: Si WebSocket falla, FCM sigue funcionando
- ✅ **Experiencia profesional**: Igual que WhatsApp, Facebook, etc.

---

## 🔐 Seguridad

- ✅ FCM tokens son únicos por dispositivo
- ✅ Se renuevan automáticamente (onTokenRefresh)
- ✅ Se invalidan al desinstalar app
- ✅ No contienen información sensible
- ✅ Backend valida firebase_uid antes de guardar token

---

## 📝 Notas Importantes

1. **serviceAccountKey.json**: Ya configurado en `firebaseAdmin.js`
2. **firebase-admin**: Ya instalado en package.json (v13.5.0)
3. **Canales Android**: Se usan los mismos canales que notificaciones locales
   - `puntos_channel` para puntos ganados
   - `descuento_channel` para descuentos
4. **Logs**: Todos los envíos se registran en consola del servidor
5. **Errores**: Los errores de FCM no interrumpen el flujo de asignación de puntos

---

## ✅ Estado Actual

- [x] Tabla Usuario con campo fcm_token
- [x] Endpoint para actualizar token
- [x] Servicio FCM con 3 tipos de notificaciones
- [x] Integración en asignarPuntos
- [x] Integración en canjearProducto
- [x] Integración en aplicarDescuentoPuntos
- [ ] Configuración Flutter (pendiente)
- [ ] Testing con dispositivos reales (pendiente)

---

## 🚀 Resultado Final

Los usuarios recibirán notificaciones push:

- ✅ Con la app abierta (WebSocket + Notificación local)
- ✅ Con la app en segundo plano (FCM)
- ✅ Con la app completamente cerrada (FCM)
- ✅ Después de reiniciar el dispositivo (FCM)

**Sistema profesional de notificaciones igual que apps comerciales** 🎉
