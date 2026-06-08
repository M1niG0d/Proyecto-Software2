/**
 * Configuración global de la aplicación
 */

const CONFIG = {
  // Para el APK o pruebas en red local:
  // USA TU IP LOCAL (ej: http://192.168.1.50:3000/api) en el archivo .env
  // No uses "localhost" si vas a probar en un celular físico.
  API_URL: import.meta.env.VITE_API_URL || '/api',
};

/*if (import.meta.env.DEV) {
  console.log('--- DEBUG CONFIG ---');
  console.log('API_URL:', CONFIG.API_URL);
  console.log('--------------------');
}*/

export default CONFIG;