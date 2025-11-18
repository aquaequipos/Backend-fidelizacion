#!/usr/bin/env node
/**
 * Usage:
 *  node scripts/setRole.js --email user1@example.com,user2@example.com --role ADMIN
 *  node scripts/setRole.js --uid uid1,uid2 --role ADMIN
 *
 * The script will:
 *  - Resolve emails to UIDs if necessary
 *  - Call admin.auth().setCustomUserClaims(uid, { role })
 *  - If a Usuario DB row exists for that uid or email, update Usuario.rol = role
 */

require('dotenv').config();
const admin = require('../src/config/firebaseAdmin');
const Usuario = require('../src/models/usuario.model');

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--email') out.emails = (args[i + 1] || '').split(',').map((s) => s.trim()).filter(Boolean), i++;
    else if (a === '--uid') out.uids = (args[i + 1] || '').split(',').map((s) => s.trim()).filter(Boolean), i++;
    else if (a === '--role') out.role = args[i + 1], i++;
  }
  return out;
}

async function main() {
  const { emails = [], uids = [], role } = parseArgs();
  if ((!emails.length && !uids.length) || !role) {
    console.error('Usage: node scripts/setRole.js --email user1@example.com,user2@example.com --role ROLE');
    process.exit(1);
  }

  const targets = [];

  // resolve emails to uid
  for (const email of emails) {
    try {
      const userRecord = await admin.auth().getUserByEmail(email);
      targets.push({ uid: userRecord.uid, email });
    } catch (err) {
      console.error(`Could not resolve email ${email}:`, err.message || err);
    }
  }

  for (const uid of uids) targets.push({ uid });

  if (!targets.length) {
    console.error('No valid targets found');
    process.exit(2);
  }

  for (const t of targets) {
    try {
      console.log(`Setting role=${role} for uid=${t.uid}`);
      await admin.auth().setCustomUserClaims(t.uid, { role });
      console.log('Custom claim set in Firebase auth for', t.uid);

      // try to sync with DB Usuario table
      try {
        let usuario = null;
        if (t.uid) {
          usuario = await Usuario.findOne({ where: { firebase_uid: t.uid } });
        }
        if (!usuario && t.email) {
          usuario = await Usuario.findOne({ where: { correo: t.email } });
        }
        if (usuario) {
          await usuario.update({ rol: role });
          console.log('Updated Usuario.rol in DB for', usuario.correo || usuario.id_usuario);
        } else {
          console.log('No Usuario DB row found to sync for', t.uid || t.email);
        }
      } catch (dberr) {
        console.warn('Could not sync role to Usuario table:', dberr.message || dberr);
      }
    } catch (err) {
      console.error('Error setting custom claim for', t.uid, err.message || err);
    }
  }

  console.log('Done');
  process.exit(0);
}

main();
