import './MiniDireccion.css';
import useGlobalStore from '../../../../../globalState/stateGlobal';
import { secureFetch } from '../../../../../servicios/secureFetch';
function MiniDireccion({ direccion = {}, esPrincipal = false, esFacturacion = false, mostrarEstrella = false, mostrarMenu = false , onModificar }) {
    const { cliente, setCliente } = useGlobalStore();



const handleEliminar = (dir) => {
    const modal = document.getElementById('modalConfirmarBorrado');
    modal.dataset.id = dir._id;
    modal.dataset.idcliente = cliente._id;
};


const confirmarEliminar = async () => {
    const modal = document.getElementById('modalConfirmarBorrado');
    const idBorrar = modal.dataset.id;
    const idCliente = modal.dataset.idcliente;
    
    if (!idBorrar || !idCliente) return;

    try {
        const res = await secureFetch("http://localhost:3000/api/Cliente/AccionDireccion", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                accion: "eliminar", 
                direccion: { 
                    _id: idBorrar,
                    idCliente: idCliente
                } 
            })
        });

        const data = await res.json();

        if (data.error) {
            alert(`Error al eliminar: ${data.error}`);
            return;
        }

        setCliente({ direcciones: data.direcciones });

        const modalBootstrap = bootstrap.Modal.getInstance(modal);
        modalBootstrap.hide();

    } catch (err) {
        console.error(err);
        alert('Error al eliminar la dirección.');
    }
};
    return (
        <>
            <div className='card'>
                <div className='card-body'>
                    {/* TÍTULO */}
                    <h5 className='card-title mb-2'>
                        {mostrarEstrella && <i className="fa-solid fa-star" style={{ color: '#ff6000', fontSize:'23px', marginRight:'8px' }}></i>} 
                        {esPrincipal ? 'Dirección principal' : esFacturacion ? 'Dirección de facturación' : 'Dirección adicional'}
                    </h5>

                    {/* NOMBRE Y DROPDOWN */}
                    <div className='d-flex justify-content-between mb-2'>
                        <p className='card-text'>{direccion.nombre || 'NOMBRE APELLIDOS'}</p>

                        {mostrarMenu && (
                            <div className='dropdown'>
                                <button className='btn btn-dropdown dropdown-toggle btn-sm' type='button' data-bs-toggle='dropdown' aria-expanded='false'>
                                    <img src='/images/3puntos-dropdown.svg' alt='dropdown' style={{ width: '4px', height: '17px' }} />
                                </button>
                                <ul className='dropdown-menu'>
                                    <li><button className='dropdown-item'>Usar como direccion de facturacion y envio por defecto</button></li>
                                    <li><button className='dropdown-item'>Usar como mi direccion de envio por defecto</button></li>
                                    <li><button className='dropdown-item'>Usar como mi direccion de facturacion por defecto</button></li>
                                    <li><button className='dropdown-item'>Modificar datos</button></li>
                                    <li><button className='dropdown-item' onClick={() => handleEliminar(direccion)} data-bs-toggle="modal" data-bs-target="#modalConfirmarBorrado">Borrar la direccion</button></li>
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* DATOS DE LA DIRECCIÓN */}
                    <p className='card-text'>{direccion.calle || 'Calle, numero, piso, escalera,...'}</p>
                    <p className='card-text'>{direccion.municipio ?  `${direccion.municipio.DMUN50}, ${direccion.provincia.PRO}, ${direccion.cp}` : 'Municipio, Provincia, CP'}</p>
                    <p className='card-text'>{direccion.pais || 'Pais'}</p>
                    <p className='card-text'>Telefono: {direccion.telefono || '....'}</p>

                    {/* BOTONES SOLO PARA DIRECCIONES PRINCIPAL/FACTURACIÓN */}
                    {!mostrarMenu && (
                        <div className='d-flex justify-content-end gap-2'>
                            <button className='btn btn-hsn-2 btn-sm' onClick={() => onModificar(direccion)}>
                                Modificar
                            </button>
                            <button className='btn btn-hsn-2 btn-sm' onClick={() => handleEliminar(direccion)} data-bs-toggle="modal" data-bs-target="#modalConfirmarBorrado">
                                Eliminar
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL DE CONFIRMACIÓN */}
            <div className="modal fade" id="modalConfirmarBorrado" tabIndex="-1" aria-labelledby="modalConfirmarBorradoLabel" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="modalConfirmarBorradoLabel">Confirmar eliminación</h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            ¿Seguro que quieres eliminar esta dirección?
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" className="btn btn-danger" onClick={confirmarEliminar}>Eliminar</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default MiniDireccion;
