const jwt = require('jsonwebtoken');

module.exports = {
    crearToken: (payload, opcionesToken) => {
        const secret = process.env.FIRMA_JWT_SERVER;
        if (!secret) {
            console.error('FIRMA_JWT_SERVER no está definida en el entorno');
            throw new Error('FIRMA_JWT_SERVER no configurada');
        }
        const token = jwt.sign(payload, secret, opcionesToken);
        return token;
    },

    verificarToken: (tokenAcceso, tokenRefresh) => {
        if (tokenAcceso === null || tokenAcceso === undefined || tokenAcceso === '') {
            console.error('Token no proporcionado');
            return null;
        }

        if (typeof tokenAcceso !== 'string') {
            console.error('Token debe ser un string');
            return null;
        }

        const secret = process.env.FIRMA_JWT_SERVER;
        if (!secret) {
            console.error('FIRMA_JWT_SERVER no está definida');
            return null;
        }

        try {
            const payload = jwt.verify(tokenAcceso, secret);
            return payload;
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                console.log('Token expirado');
            } else {
                console.error('Error al verificar el token JWT:', error.message);
            }
            return null;
        }
    },

    extraerTokenCabecera: (cabeceras) => {
        let valorTokenAcceso = null;
        let valorTokenRefresh = null;

        if (cabeceras['authorization']) {
            const partes = cabeceras['authorization'].split(' ');
            if (partes.length > 1) {
                valorTokenAcceso = partes[1];
            }
        } else if (cabeceras['Authorization']) {
            const partes = cabeceras['Authorization'].split(' ');
            if (partes.length > 1) {
                valorTokenAcceso = partes[1];
            }
        }

        if (cabeceras['x-refresh-token']) {
            valorTokenRefresh = cabeceras['x-refresh-token'];
        } else if (cabeceras['X-REFRESH-TOKEN']) {
            valorTokenRefresh = cabeceras['X-REFRESH-TOKEN'];
        }

        return { valorTokenAcceso, valorTokenRefresh };
    }
};