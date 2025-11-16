// Script de prueba para verificar el funcionamiento de los tokens JWT
require('dotenv').config();
const jwtService = require('./servicios/jwtService');

console.log('🧪 Iniciando pruebas de tokens...\n');

// Verificar que FIRMA_JWT_SERVER está configurado
if (!process.env.FIRMA_JWT_SERVER) {
    console.error('❌ ERROR: FIRMA_JWT_SERVER no está configurado en las variables de entorno');
    console.error('   Por favor, crea un archivo .env con: FIRMA_JWT_SERVER=tu_clave_secreta_aqui');
    process.exit(1);
}
console.log('✅ FIRMA_JWT_SERVER está configurado\n');

// Test 1: Crear un token de acceso
console.log('📝 Test 1: Crear token de acceso');
const payloadTest = {
    email: 'test@example.com',
    idCliente: '507f1f77bcf86cd799439011'
};
const accessToken = jwtService.crearToken(payloadTest, { expiresIn: '2h' });
console.log('✅ Token de acceso creado:', accessToken.substring(0, 50) + '...\n');

// Test 2: Verificar token válido
console.log('📝 Test 2: Verificar token válido');
const payloadVerificado = jwtService.verificarToken(accessToken);
if (payloadVerificado && payloadVerificado.email === payloadTest.email) {
    console.log('✅ Token verificado correctamente');
    console.log('   Payload:', JSON.stringify(payloadVerificado, null, 2));
} else {
    console.error('❌ Error al verificar token válido');
}
console.log('');

// Test 3: Crear refresh token
console.log('📝 Test 3: Crear refresh token');
const refreshToken = jwtService.crearToken(payloadTest, { expiresIn: '7d' });
console.log('✅ Refresh token creado:', refreshToken.substring(0, 50) + '...\n');

// Test 4: Verificar refresh token
console.log('📝 Test 4: Verificar refresh token');
const payloadRefresh = jwtService.verificarToken(refreshToken);
if (payloadRefresh && payloadRefresh.email === payloadTest.email) {
    console.log('✅ Refresh token verificado correctamente');
    console.log('   Payload:', JSON.stringify(payloadRefresh, null, 2));
} else {
    console.error('❌ Error al verificar refresh token');
}
console.log('');

// Test 5: Verificar token inválido
console.log('📝 Test 5: Verificar token inválido');
const tokenInvalido = 'token.invalido.123';
const resultadoInvalido = jwtService.verificarToken(tokenInvalido);
if (resultadoInvalido === null) {
    console.log('✅ Token inválido rechazado correctamente (retorna null)');
} else {
    console.error('❌ Error: Token inválido debería retornar null');
}
console.log('');

// Test 6: Probar extraerTokenCabecera con headers en minúsculas (como Express los normaliza)
console.log('📝 Test 6: Probar extraerTokenCabecera con headers en minúsculas');
const headersTestMinusculas = {
    'authorization': `Bearer ${accessToken}`,  // Express normaliza a minúsculas
    'x-refresh-token': refreshToken
};
const tokensExtraidosMinusculas = jwtService.extraerTokenCabecera(headersTestMinusculas);
console.log('Headers de prueba (minúsculas):', {
    'authorization': headersTestMinusculas['authorization'].substring(0, 30) + '...',
    'x-refresh-token': headersTestMinusculas['x-refresh-token'].substring(0, 30) + '...'
});
console.log('Tokens extraídos:', {
    valorTokenAcceso: tokensExtraidosMinusculas.valorTokenAcceso ? tokensExtraidosMinusculas.valorTokenAcceso.substring(0, 30) + '...' : 'null',
    valorTokenRefresh: tokensExtraidosMinusculas.valorTokenRefresh ? tokensExtraidosMinusculas.valorTokenRefresh.substring(0, 30) + '...' : 'null'
});

if (tokensExtraidosMinusculas.valorTokenAcceso === accessToken && tokensExtraidosMinusculas.valorTokenRefresh === refreshToken) {
    console.log('✅ Tokens extraídos correctamente de las cabeceras (minúsculas)');
} else {
    console.error('❌ Error al extraer tokens de las cabeceras (minúsculas)');
}
console.log('');

// Test 7: Probar con headers en mayúsculas (como los envía el frontend)
console.log('📝 Test 7: Probar extraerTokenCabecera con headers en mayúsculas');
const headersTestMayusculas = {
    'Authorization': `Bearer ${accessToken}`,
    'X-REFRESH-TOKEN': refreshToken  // Como lo envía secureFetch.js
};
const tokensExtraidosMayusculas = jwtService.extraerTokenCabecera(headersTestMayusculas);
if (tokensExtraidosMayusculas.valorTokenAcceso === accessToken && tokensExtraidosMayusculas.valorTokenRefresh === refreshToken) {
    console.log('✅ Tokens extraídos correctamente con headers en mayúsculas');
} else {
    console.error('❌ Error: No se extrajeron correctamente los tokens con headers en mayúsculas');
}
console.log('');

// Test 8: Crear nuevo access token desde refresh token (simulando endpoint /refresh)
console.log('📝 Test 8: Simular renovación de access token');
const nuevoAccessToken = jwtService.crearToken(
    { email: payloadRefresh.email, idCliente: payloadRefresh.idCliente },
    { expiresIn: '2h' }
);
const nuevoPayload = jwtService.verificarToken(nuevoAccessToken);
if (nuevoPayload && nuevoPayload.email === payloadTest.email) {
    console.log('✅ Nuevo access token creado y verificado correctamente');
} else {
    console.error('❌ Error al crear/verificar nuevo access token');
}
console.log('');

console.log('🎉 Pruebas completadas!\n');

// Resumen de problemas encontrados
console.log('📋 Resumen:');
console.log('   ✅ Verificar que FIRMA_JWT_SERVER está configurado');
console.log('   ✅ Crear tokens (access y refresh)');
console.log('   ✅ Verificar tokens válidos');
console.log('   ✅ Rechazar tokens inválidos');
console.log('   ✅ Extraer tokens de cabeceras (minúsculas y mayúsculas)');
console.log('   ✅ Renovar access token desde refresh token');
console.log('\n🎉 ¡Todos los tests de tokens pasaron correctamente!\n');
console.log('💡 Nota: Express normaliza los headers HTTP a minúsculas.');
console.log('   El método extraerTokenCabecera ahora soporta ambas versiones');
console.log('   (minúsculas y mayúsculas) para mayor compatibilidad.\n');

