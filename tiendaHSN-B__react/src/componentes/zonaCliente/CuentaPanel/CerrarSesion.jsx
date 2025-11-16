import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useGlobalState from '../../../globalState/stateGlobal';

function CerrarSesion() {
    const navigate = useNavigate();
    const logout = useGlobalState(state => state.logout);

    useEffect(() => {
        // Ejecutar logout cuando el componente se monta
        logout();
        
        // Redirigir al inicio después de un breve delay
        setTimeout(() => {
            navigate('/');
        }, 1000);
    }, [logout, navigate]);

    return (
        <div className="container mt-4">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="alert alert-success" role="alert">
                        <h4 className="alert-heading">¡Sesión cerrada!</h4>
                        <p>Has cerrado sesión correctamente. Serás redirigido a la página principal...</p>
                        <hr />
                        <p className="mb-0">Si no eres redirigido automáticamente, <a href="/">haz clic aquí</a>.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CerrarSesion;

