// Script para asignar roles personalizados en Firebase a partir de un correo
const admin = require('../src/config/firebaseAdmin');

async function setUserRoleByEmail(email, role) {
  try {
    const user = await admin.auth().getUserByEmail(email);
    await admin.auth().setCustomUserClaims(user.uid, { role });
    console.log(`Rol '${role}' asignado a ${email}`);
  } catch (err) {
    console.error('Error asignando rol:', err);
  }
}

// Ejemplo de uso: node scripts/setUserRole.js usuario@ejemplo.com admin
if (require.main === module) {
  const [email, role] = process.argv.slice(2);
  if (!email || !role) {
    console.log('Uso: node scripts/setUserRole.js <correo> <rol>');
    process.exit(1);
  }
  setUserRoleByEmail(email, role);
}
