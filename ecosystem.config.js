module.exports = {
  apps: [
    {
      name: 'backend-fidelizacion',
      script: './app.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time: true
    },
    {
      name: 'desactivar-temporadas-cron',
      script: './scripts/desactivarTemporadasVencidas.js',
      instances: 1,
      exec_mode: 'fork',
      cron_restart: '0 0 * * *', // Ejecutar diariamente a las 00:00
      autorestart: false, // No reiniciar automáticamente (solo con cron)
      watch: false,
      env: {
        NODE_ENV: 'production'
      }
    }
  ]
};
