require('dotenv').config();
const admin = require('../src/config/firebaseAdmin');

async function mostrarRolPorCorreo(email) {
  try {
    const user = await admin.auth().getUserByEmail(email);
    const claims = user.customClaims;
    console.log(`Rol para ${email}:`, claims ? claims.role : 'No tiene rol asignado');
  } catch (err) {
    console.error('Error al consultar usuario:', err.message);
  }
}

mostrarRolPorCorreo('cristoferperez3@gmail.com');
