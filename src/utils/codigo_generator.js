/**
 * Genera un código único de 6 dígitos para clientes
 * Formato: XXXXXX (números)
 */
function generarCodigoCliente() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

module.exports = { generarCodigoCliente };
