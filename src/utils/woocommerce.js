const axios = require('axios');
require('dotenv').config();

const WOOCOMMERCE_URL = process.env.WOOCOMMERCE_URL;
const WOOCOMMERCE_CONSUMER_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY;
const WOOCOMMERCE_CONSUMER_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET;

async function obtenerProductosWoo(page = 1, perPage = 20) {
  try {
    const url = `${WOOCOMMERCE_URL}/wp-json/wc/v3/products`;
    const response = await axios.get(url, {
      auth: {
        username: WOOCOMMERCE_CONSUMER_KEY,
        password: WOOCOMMERCE_CONSUMER_SECRET,
      },
      params: {
        page: page,
        per_page: perPage
      }
    });
    // WooCommerce devuelve el total de productos y páginas en los headers
    const totalProducts = parseInt(response.headers['x-wp-total'] || '0');
    const totalPages = parseInt(response.headers['x-wp-totalpages'] || '1');
    
    return {
      products: response.data,
      totalProducts,
      totalPages,
      currentPage: page
    };
  } catch (error) {
    console.error('Error al obtener productos de WooCommerce:', error.message);
    throw error;
  }
}

module.exports = { obtenerProductosWoo };
