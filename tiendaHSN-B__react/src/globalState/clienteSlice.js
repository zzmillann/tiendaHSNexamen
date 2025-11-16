export default function clienteSlice(set,get,store){
    return {
        cliente: JSON.parse( localStorage.getItem('stateGlobal-storage') )?.state?.cliente || null,
        accessToken: JSON.parse( localStorage.getItem('stateGlobal-storage') )?.state?.accessToken || null,
        refreshToken: JSON.parse( localStorage.getItem('stateGlobal-storage') )?.state?.refreshToken || null,
        mensaje: '',        // Texto del mensaje
        mensajeTipo: '',    // 'success' o 'error'
        setCliente: (nuevoDatoCliente)=>{
            set(state => {
                let existente = state.cliente;
                if (!existente) {
                    existente = {};
                }
                const nuevoCliente = Object.assign({}, existente, nuevoDatoCliente);
                return { ...state, cliente: nuevoCliente };
            });
        },
        setAccessToken: (newAccessToken)=> { 
            set(state => {
                return { ...state, accessToken: newAccessToken };
            });
        },
        setRefreshToken: (newRefreshToken)=> { 
            set(state => {
                return { ...state, refreshToken: newRefreshToken };
            });
        },
        logout: ()=> {
            set(state => {
                return {
                    ...state,
                    cliente: null,
                    accessToken: null,
                    refreshToken: null
                };
            });
            console.log('Sesión cerrada correctamente');
        },
 }
}