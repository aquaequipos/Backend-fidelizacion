
const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT || path.join(__dirname, '../../serviceAccountKey.json');
let serviceAccount;
try {
  // Si la ruta es absoluta, usar fs.readFileSync y JSON.parse
  if (path.isAbsolute(serviceAccountPath)) {
    serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
  } else {
    serviceAccount = require(serviceAccountPath);
  }
} catch (err) {
  console.warn('Firebase service account not found at', serviceAccountPath, ', firebase-admin initialization may fail in dev.');
}

if (serviceAccount) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
} else {
  // try default initialization (works on some hosting providers)
  try { admin.initializeApp(); } catch (e) { /* ignore */ }
}

module.exports = admin;
