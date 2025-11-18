/**
 * Script para actualizar el estado de temporadas existentes
 * Útil después de agregar el campo 'activa' al modelo
 * 
 * Uso: node scripts/actualizarEstadoTemporadas.js
 */

const { sequelize } = require('../src/config/database');
const Temporada = require('../src/models/temporada.model');
const { Op } = require('sequelize');

async function actualizarEstadoTemporadas() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a base de datos establecida\n');
    
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    // 1. Buscar todas las temporadas
    const todasTemporadas = await Temporada.findAll({
      order: [['fecha_inicio', 'DESC']]
    });
    
    console.log(`📊 Total de temporadas encontradas: ${todasTemporadas.length}\n`);
    
    // 2. Clasificar temporadas
    const vigentes = [];
    const vencidas = [];
    const futuras = [];
    
    todasTemporadas.forEach(t => {
      const inicio = new Date(t.fecha_inicio);
      const fin = new Date(t.fecha_fin);
      
      if (hoy < inicio) {
        futuras.push(t);
      } else if (hoy > fin) {
        vencidas.push(t);
      } else {
        vigentes.push(t);
      }
    });
    
    console.log('📈 Clasificación de temporadas:');
    console.log(`  - Vigentes (pueden activarse): ${vigentes.length}`);
    console.log(`  - Vencidas (deben desactivarse): ${vencidas.length}`);
    console.log(`  - Futuras (aún no empiezan): ${futuras.length}\n`);
    
    // 3. Desactivar todas las vencidas
    if (vencidas.length > 0) {
      await Temporada.update(
        { activa: false },
        { where: { id_temporada: vencidas.map(t => t.id_temporada) } }
      );
      console.log('✅ Temporadas vencidas desactivadas:');
      vencidas.forEach(t => {
        console.log(`  - ${t.nombre} (${t.fecha_inicio} - ${t.fecha_fin})`);
      });
      console.log('');
    }
    
    // 4. Desactivar todas las futuras
    if (futuras.length > 0) {
      await Temporada.update(
        { activa: false },
        { where: { id_temporada: futuras.map(t => t.id_temporada) } }
      );
      console.log('✅ Temporadas futuras desactivadas (esperando fecha de inicio):');
      futuras.forEach(t => {
        console.log(`  - ${t.nombre} (${t.fecha_inicio} - ${t.fecha_fin})`);
      });
      console.log('');
    }
    
    // 5. Mostrar temporadas vigentes (admin debe decidir cuál activar)
    if (vigentes.length > 0) {
      console.log('⚠️  Temporadas vigentes (debes activar manualmente una):');
      vigentes.forEach(t => {
        console.log(`  - ${t.nombre} (${t.fecha_inicio} - ${t.fecha_fin}) - Estado: ${t.activa ? 'ACTIVA' : 'INACTIVA'}`);
      });
      console.log('\n💡 Usa el endpoint POST /api/temporada/:id/activar para activar la temporada deseada\n');
    }
    
    console.log('✅ Actualización completada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

actualizarEstadoTemporadas();
