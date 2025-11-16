import './LibretaDirecciones.css';
import MiniDireccion from './MiniDireccionComp/MiniDireccion';
import ModalDirecciones from './ModalDireccionesComp/ModalDirecciones';
import useGlobalStore from '../../../../globalState/stateGlobal';
import { useState } from 'react';
function LibretaDirecciones() {
  const { cliente } = useGlobalStore(); 
  const direcciones = cliente?.direcciones || [];

  const principal = direcciones.find(dir => dir.esPrincipal);
  const facturacion = direcciones.find(dir => dir.esFacturacion);
  const adicionales = direcciones.filter(dir => !dir.esPrincipal && !dir.esFacturacion);
    const [direccionEditar, setDireccionEditar] = useState(null);

  const sinDirecciones = direcciones.length === 0; //mecanismo  que lo que he hecho es que si no hay direcciones  odirecciones.lenght es 0 pues que salga como un 
  //recuadro de que no ienes direcciones


const handleModificarDireccion = (dir) => {
    setDireccionEditar(dir); // guardamos la dirección a editar
    const modalEl = document.getElementById('modalDirecciones');
    const modal = new bootstrap.Modal(modalEl);
    modal.show(); // abrimos el modal
};
  return (
    <div className="container">

      <div className="row m-4">
        <div className="col-12">
          <h2>Libreta de Direcciones</h2>
          <hr />
          <p>En esta zona puedes gestionar tanto las direcciones de tus envíos como los datos de facturación</p>
        </div>
      </div>

      {sinDirecciones ? (
        <div className="row m-4 border p-3">
          <div className="col-12">
            <p>No tienes direcciones asignadas. Añade tu primera dirección para continuar.</p>
          </div>
        </div>
      ) : (
        <>
          {/* Direcciones principales y de facturación */}
          <div className="row m-4">
            {principal && (
              <div className="col-12">
                <MiniDireccion 
                  direccion={principal} 
                  esPrincipal={true} 
                  mostrarEstrella={true} 
                  mostrarMenu={false} 
                  onModificar={handleModificarDireccion}
                />
              </div>
            )}
            {facturacion && (
              <div className="col-12">
                <MiniDireccion 
                  direccion={facturacion} 
                  esFacturacion={true} 
                  mostrarEstrella={true} 
                  mostrarMenu={false} 
                  onModificar={handleModificarDireccion}
                />
              </div>
            )}
          </div>

          {/* Direcciones adicionales */}
          <div className="row m-4">
            <div className="col-12">
              <h2>Direcciones adicionales</h2>
              <hr />
              <p>Añade, edita o elimina direcciones adicionales para tus envíos y facturación.</p>
            </div>
          </div>

          <div className="row m-4">
            {adicionales.length > 0 ? (
              adicionales.map((dir, idx) => (
                <div className="col-12" key={idx}>
                  <MiniDireccion 
                    direccion={dir} 
                    mostrarEstrella={false} 
                    mostrarMenu={true} 
                     onModificar={handleModificarDireccion}
                  />
                </div>
              ))
            ) : (
              <div className="col-12 border p-3">
                <p>No tiene direcciones adicionales en su libreta de direcciones.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Botón para añadir dirección */}
      <div className="row m-4">
        <div className="col-12 d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-hsn-1"
            data-bs-toggle="modal"
            data-bs-target="#modalDirecciones"
          >
            <i className="fa-solid fa-plus"></i> AÑADIR DIRECCION
          </button>
        </div>
      </div>

    <ModalDirecciones direccionEditar={direccionEditar} setDireccionEditar={setDireccionEditar} />

    </div>
  );
}

export default LibretaDirecciones;
