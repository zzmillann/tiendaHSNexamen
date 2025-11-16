import './ModalDirecciones.css';
import { useState, useEffect } from 'react';
import useGlobalState from '../../../../../globalState/stateGlobal';
import { secureFetch } from '../../../../../servicios/secureFetch';
function ModalDirecciones({ direccionEditar, setDireccionEditar }) {
    const esEdicion = !!direccionEditar;
    const API_KEY = '0ad57b8ed5d587895465d7452484bf77913c641f024ae59a345a4899a1e0b35d'

    const [provincias, setProvincias] = useState([]);
    const [municipios, setMunicipios] = useState([]);
    const [provinciaSeleccionada, setProvinciaSeleccionada] = useState('');
    const [formValido, setFormValido] = useState(false);
    const [alert, setAlert] = useState({ mensaje: '', tipo: null })






const [formulario, setFormulario] = useState({
    nombre: '',
    apellidos: '',
    telefono: '',
    direccion: '',
    municipio: '',
    codigoPostal: '',
    pais: '',
    empresa: '',
    esPrincipal: false,
    esFacturacion: false
});


    const setCliente = useGlobalState(state => state.setCliente);
    const cliente = useGlobalState(state => state.cliente);



useEffect(() => {
  if (direccionEditar) {
    const nombreCompleto = direccionEditar.nombre || '';
    const partesNombre = nombreCompleto.split(' ');

    setFormulario({
      nombre: partesNombre[0] || '',
      apellidos: partesNombre.slice(1).join(' ') || '',
      telefono: direccionEditar.telefono || '',
      direccion: direccionEditar.calle || '',
      municipio: direccionEditar.municipio?.DMUN50 || '',
      codigoPostal: direccionEditar.cp || '',
      pais: direccionEditar.pais || '',
      empresa: direccionEditar.empresa || '',
      esPrincipal: direccionEditar.esPrincipal || false,
      esFacturacion: direccionEditar.esFacturacion || false
    });

    setProvinciaSeleccionada(direccionEditar.provincia?.PRO || '');
  }
}, [direccionEditar]);


    useEffect(() => {
      console.log('Estado global del cliente actualizado:', cliente);
    }, [cliente]);

    useEffect(() => {
        const { nombre, apellidos, telefono, direccion, municipio, codigoPostal, pais } = formulario;
        const valido = nombre && apellidos && telefono && direccion && municipio && provinciaSeleccionada && codigoPostal && pais;
        setFormValido(valido);
    }, [formulario, provinciaSeleccionada]);

    const handleChange = (campo, valor) => {
        setFormulario(prev => ({ ...prev, [campo]: valor }));
    };

    function alertaTipo({ mensaje, tipo }) {
        if (!mensaje) return null; 
        const clase = tipo === 'error' ? 'alert-danger' : 'alert-success';
        return (
            <div className={`alert ${clase} mt-2`} role="alert">
                <h4 className="alert-heading">{tipo === 'error' ? '¡Error!' : '¡Bien hecho !'}</h4>
                <p>{mensaje}</p>
                <hr />
                <p className="mb-0">Este mensaje se cerrará automáticamente.</p>
            </div>
        );
    }

const handleSubmit = async (ev) => {
  ev.preventDefault();

  if (!formValido) {
    setAlert({ mensaje: 'Completa todos los campos obligatorios.', tipo: 'error' });
    setTimeout(() => setAlert({ mensaje: '', tipo: null }), 3000);
    return;
  }

  const provinciaObj = provincias.find(p => p.PRO === provinciaSeleccionada);
  const municipioObj = municipios.find(m => m.DMUN50 === formulario.municipio);

  const direccionNueva = {
    nombre: `${formulario.nombre} ${formulario.apellidos}`.trim(),
    calle: formulario.direccion,
    municipio: municipioObj || {},
    provincia: provinciaObj || {},
    cp: formulario.codigoPostal,
    pais: formulario.pais,
    telefono: formulario.telefono,
    empresa: formulario.empresa || '',
    esPrincipal: formulario.esPrincipal || false,
    esFacturacion: formulario.esFacturacion || false,
    idCliente: cliente._id
  };

  if (direccionEditar && direccionEditar._id) {
    console.log("MODO EDICIÓN - _id de la dirección:", direccionEditar._id);
    direccionNueva._id = direccionEditar._id;
  } else {
    console.log("MODO CREACIÓN - No hay _id");
  }

  try {
    const accion = esEdicion ? "modificar" : "crear";

    console.log("Datos del cliente:", cliente);
    console.log("ID del cliente:", cliente._id);
    console.log("Tipo del ID:", typeof cliente._id);
    console.log("Acción:", accion);
    console.log("Enviando al backend:", { accion, direccion: direccionNueva });

    const res = await secureFetch("http://localhost:3000/api/Cliente/AccionDireccion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accion, direccion: direccionNueva })
    });

    console.log("Respuesta del fetch:", res);

    const data = await res.json();
    console.log("Datos de respuesta:", data);

    if (!res.ok || data.error) {
      setAlert({ mensaje: data.error || 'Error desconocido', tipo: "error" });
      setTimeout(() => setAlert({ mensaje: '', tipo: null }), 3000);
      return;
    }

    setCliente({ direcciones: data.direcciones });
    console.log("Estado global actualizado con las direcciones");
    setFormulario({
      nombre: '',
      apellidos: '',
      telefono: '',
      direccion: '',
      municipio: '',
      codigoPostal: '',
      pais: '',
      empresa: '',
      esPrincipal: false,
      esFacturacion: false
    });
    setProvinciaSeleccionada('');
    setDireccionEditar(null);

    const modalEl = document.getElementById('modalDirecciones');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal?.hide();

    setAlert({ mensaje: `Dirección ${esEdicion ? 'actualizada' : 'guardada'} correctamente.`, tipo: 'success' });
    setTimeout(() => setAlert({ mensaje: '', tipo: null }), 3000);
    
  } catch (error) {
    console.error('Error en handleSubmit:', error);
    setAlert({ mensaje: 'Error al guardar la dirección', tipo: 'error' });
    setTimeout(() => setAlert({ mensaje: '', tipo: null }), 3000);
  }
};
    useEffect(() => {
      async function cargarProvincias() {
        try {
          const res = await fetch(`https://apiv1.geoapi.es/provincias/?FORMAT=json&KEY=${API_KEY}`);
          const json = await res.json();
          const provinciasData = json.data || [];
          setProvincias(provinciasData);
          console.log('Provincias cargadas:', provinciasData);
        } catch (error) {
          console.error('Error cargando provincias:', error);
        }
      }
      cargarProvincias();
    }, []);

    useEffect(() => {
      if (!provinciaSeleccionada) return;

      async function cargarMunicipios() {
        try {
          const provincia = provincias.find(p => p.PRO === provinciaSeleccionada);
          if (!provincia) return;
          const res = await fetch(`https://apiv1.geoapi.es/municipios/?CPRO=${provincia.CPRO}&FORMAT=json&KEY=${API_KEY}`);
          const json = await res.json();
          setMunicipios(json.data || []);
        } catch (error) {
          console.error('Error cargando municipios:', error);
        }
      }

      cargarMunicipios();
    }, [provinciaSeleccionada, provincias]);

    return (
        <div className='modal fade' id='modalDirecciones' data-bs-backdrop='static' data-bs-keyboard='false' tabIndex='-1' aria-labelledby='modalDireccionesLabel' aria-hidden='true'>
            <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content">
                    <div className='modal-header'>
                        <h2 className='modal-title fs-5' id='modalDireccionesLabel'>Alta de nueva Direccion/Editar la Direccion</h2>
                        <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div className='modal-body'>
                        <div className='container'>

                            {/* MOSTRAR ALERTA */}
                            {alertaTipo(alert)}
                            
                            <form onSubmit={handleSubmit}>
                            
                            <div className='row mt-2'>
                                <div className='col-12'>
                                    <h5 style={{borderBottom: '1px solid #ccc'}}>Informacion de contacto</h5>
                                </div>
                            </div>
                            
                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="nombre" className="form-label">Nombre<em> *</em></label>
                                        <input type="text" className="form-control" id="nombre"  value={formulario.nombre} onChange={e => handleChange('nombre', e.target.value)}/>
                                    </div>
                                </div>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="apellidos" className="form-label">Apellidos<em> *</em></label>
                                        <input type="text" className="form-control" id="apellidos" value={formulario.apellidos} onChange={e => handleChange('apellidos', e.target.value)} />
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="mb-3">
                                        <label htmlFor="empresa" className="form-label">Empresa</label>
                                        <input type="text" className="form-control" id="empresa" value={formulario.empresa} onChange={e => handleChange('empresa', e.target.value)} />
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="mb-3">
                                        <label htmlFor="telefono" className="form-label">Telefono<em> *</em></label>
                                        <input type="text" className="form-control" id="telefono"  value={formulario.telefono} onChange={e => handleChange('telefono', e.target.value)}/>
                                    </div>
                                </div>
                            </div>

                            <div className='row mt-4'>
                                <div className='col-12'>
                                    <h5 style={{borderBottom: '1px solid #ccc'}}>Datos Direccion</h5>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-12'>
                                    <div className="mb-3">
                                        <label htmlFor="direccion" className="form-label">Direccion (Calle, Numero, Portal, Piso...)<em> *</em></label>
                                        <input type="text" className="form-control" id="direccion"  value={formulario.direccion} onChange={e => handleChange('direccion', e.target.value)}/>
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="municipio" className="form-label">Ciudad o Municipio:<em> *</em></label>
                                            <select id="municipio" className="form-select" value={formulario.municipio} onChange={e => handleChange('municipio', e.target.value)}>
                                            <option value="">Selecciona un municipio</option>
                                            {municipios.map(m => (
                                                <option key={m.CMUN} value={m.DMUN50}>{m.DMUN50}</option>
                                            ))}
                                            </select>
                                    </div>
                                </div>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="provincia" className="form-label">Provincia:<em> *</em></label>
                                            <select
                                            className="form-select"
                                            id="provincia"
                                            value={provinciaSeleccionada}
                                            onChange={(e) => setProvinciaSeleccionada(e.target.value)}
                                            >
                                            <option value="">Selecciona una provincia</option>
                                            {provincias.map((prov) => (
                                                <option key={prov.CPRO} value={prov.PRO}>
                                                {prov.PRO}
                                                </option>
                                            ))}
                                            </select>
                                    </div>
                                </div>
                            </div>

                            <div className='row'>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="codigoPostal" className="form-label">Codigo Postal<em> *</em></label>
                                        <input type="text" className="form-control" id="codigoPostal" value={formulario.codigoPostal} onChange={e => handleChange('codigoPostal', e.target.value)}/>
                                    </div>
                                </div>
                                <div className='col-md-6'>
                                    <div className="mb-3">
                                        <label htmlFor="pais" className="form-label">Pais<em> *</em></label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="pais"
                                        value={formulario.pais}
                                        onChange={e => handleChange('pais', e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                          <div className='row'>
                            <div className='col-md-12'>
                                <input
                                className="form-check-input"
                                type="checkbox"
                                id="checkFacturacion"
                                checked={formulario.esFacturacion}
                                onChange={e => handleChange('esFacturacion', e.target.checked)}
                                style={{ opacity: 1, display: 'flex', alignItems: 'center' }}
                                />
                                <label className="form-check-label" htmlFor="checkFacturacion">
                                Dirección de Facturación
                                </label>
                            </div>
                            </div>

                            <div className='row'>
                            <div className='col-md-12'>
                                <input
                                className="form-check-input"
                                type="checkbox"
                                id="checkEnvio"
                                checked={formulario.esPrincipal}
                                onChange={e => handleChange('esPrincipal', e.target.checked)}
                                style={{ opacity: 1, display: 'flex', alignItems: 'center' }}
                                />
                                <label className="form-check-label" htmlFor="checkEnvio">
                                Dirección de envío predeterminada (principal)
                                </label>
                            </div>
                            </div>

                            <div className='row mt-4'>
                                <div className='col-md-12 d-flex justify-content-end mb-4'>
                                    <button
                                        type="submit"
                                        className="btn btn-hsn-1"
                                        disabled={!formValido}
                                    >
                                        <i className="fa-solid fa-check"></i> GUARDAR CAMBIOS
                                    </button>
                                </div>
                            </div>
  
                            </form>                    

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ModalDirecciones;
