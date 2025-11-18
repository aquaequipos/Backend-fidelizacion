# Sequelize models for app_fidelizacion

This folder contains Sequelize model definitions generated from the provided SQL schema.

Quick start

1. Install dependencies:

```powershell
npm install
```

2. Export database credentials (example):

```powershell
$env:DB_HOST = "127.0.0.1"
$env:DB_PORT = "3306"
$env:DB_USER = "root"
$env:DB_PASS = "yourpassword"
$env:DB_NAME = "app_fidelizacion"
# If you want to drop and recreate the database, set DROP=true
$env:DROP = "true"
```

3. Synchronize models (manual)

This repository does not include an automatic `sync` helper file by default. You can synchronize the models from your application code or a short script when you need to create/update tables.

Example (Node/PowerShell):

```powershell
node -e "(async()=>{const { sequelize } = require('./src/models'); await sequelize.sync({ alter: true }); console.log('synced'); await sequelize.close(); })()"
```

Notes
- `src/models/index.js` exports the shared `sequelize` instance and the `models` object. Each model file follows the `*.model.js` naming convention and uses the shared `sequelize` from `src/config/database.js`.
- Associations are defined in `src/models/relaciones.js` and are applied automatically when you require `src/models/index.js`.
- Prefer using migrations for production schema changes (Sequelize CLI / umzug) instead of `sync({ alter: true })`.

If you want, I can add a small script you control (not automatic) to run sync or create migration scaffolding.
