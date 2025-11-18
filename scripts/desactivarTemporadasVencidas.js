/**
 * Script para desactivar automáticamente las temporadas vencidas
 * Ejecutar con cron job o manualmente
 * 
 * Ejemplo de uso:
 * node scripts/desactivarTemporadasVencidas.js
 */

const { sequelize } = require('../src/config/database');
const Temporada = require('../src/models/temporada.model');
const { Op } = require('sequelize');

async function desactivarTemporadasVencidas() {
  try {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ========== INICIO DESACTIVACIÓN AUTOMÁTICA ==========`);
    
    await sequelize.authenticate();
    console.log(`[${timestamp}] ✅ Conexión a base de datos establecida`);
    
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    const result = await Temporada.update(
      { activa: false },
      { 
        where: { 
          activa: true,
          fecha_fin: { [Op.lt]: hoy }
        } 
      }
    );
    
    console.log(`[${timestamp}] ✅ Temporadas vencidas desactivadas: ${result[0]}`);
    
    // Mostrar temporadas actualmente activas
    const activas = await Temporada.findAll({ 
      where: { activa: true },
      attributes: ['id_temporada', 'nombre', 'fecha_inicio', 'fecha_fin']
    });
    
    console.log(`[${timestamp}] 📊 Temporadas activas (${activas.length}):`);
    activas.forEach(t => {
      console.log(`[${timestamp}]   - ${t.nombre} (${t.fecha_inicio} - ${t.fecha_fin})`);
    });
    
    console.log(`[${timestamp}] ========== FIN DESACTIVACIÓN AUTOMÁTICA ==========\n`);
    
    process.exit(0);
  } catch (error) {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ❌ Error:`, error.message);
    console.error(`[${timestamp}] Stack:`, error.stack);
    process.exit(1);
  }
}

desactivarTemporadasVencidas();
