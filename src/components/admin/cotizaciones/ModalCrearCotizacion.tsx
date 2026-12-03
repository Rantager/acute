import React, { useState, useEffect } from 'react';

interface ClienteInfo {
  id: string;
  nombre: string;
  correo: string;
  telefono?: string;
}

interface ModalCrearCotizacionProps {
  isOpen: boolean;
  onClose: () => void;
  cliente: ClienteInfo | null;
  cotizacionAEditar?: any | null;
  onSaveSuccess?: () => void;
}

export default function ModalCrearCotizacion({
  isOpen,
  onClose,
  cliente,
  cotizacionAEditar,
  onSaveSuccess
}: ModalCrearCotizacionProps) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [alcances, setAlcances] = useState<string[]>(['']);
  const [tiempoDesarrollo, setTiempoDesarrollo] = useState('');
  const [notasAdicionales, setNotasAdicionales] = useState(''); // <-- NUEVO ESTADO
  const [inversion, setInversion] = useState('');
  const [formaPago, setFormaPago] = useState('50% anticipo, 50% al entregar');
  const [vigencia, setVigencia] = useState('15 días naturales');
  const [estado, setEstado] = useState('Borrador');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (cotizacionAEditar) {
      setTitulo(cotizacionAEditar.titulo_proyecto || '');
      setDescripcion(cotizacionAEditar.descripcion_proyecto || '');
      setAlcances(cotizacionAEditar.alcances && cotizacionAEditar.alcances.length > 0 ? cotizacionAEditar.alcances : ['']);
      setTiempoDesarrollo(cotizacionAEditar.tiempos_desarrollo || '');
      setNotasAdicionales(cotizacionAEditar.notas_adicionales || ''); // <-- CARGAR AL EDITAR
      setInversion(cotizacionAEditar.inversion_total || '');
      setFormaPago(cotizacionAEditar.forma_pago || '');
      setVigencia(cotizacionAEditar.vigencia || '');
      setEstado(cotizacionAEditar.estado || 'Borrador');
    } else {
      setTitulo('');
      setDescripcion('');
      setAlcances(['']);
      setTiempoDesarrollo('');
      setNotasAdicionales(''); // <-- LIMPIAR AL CREAR NUEVA
      setInversion('');
      setFormaPago('50% anticipo, 50% al entregar');
      setVigencia('15 días naturales');
      setEstado('Borrador');
    }
    setErrorMsg('');
  }, [cotizacionAEditar, cliente, isOpen]);

  if (!isOpen || !cliente) return null;

  const handleAddAlcance = () => setAlcances([...alcances, '']);
  const handleRemoveAlcance = (index: number) => setAlcances(alcances.filter((_, i) => i !== index));
  const handleChangeAlcance = (value: string, index: number) => {
    const updated = [...alcances];
    updated[index] = value;
    setAlcances(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo || !inversion) {
      setErrorMsg('Por favor completa los campos obligatorios.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const cleanAlcances = alcances.filter(a => a.trim() !== '');

    const payload = {
      id: cotizacionAEditar?.id,
      cliente_id: cliente.id,
      titulo_proyecto: titulo,
      descripcion_proyecto: descripcion,
      alcances: cleanAlcances,
      exclusiones: [],
      tiempos_desarrollo: tiempoDesarrollo,
      notas_adicionales: notasAdicionales, // <-- ENVIAR EN EL PAYLOAD
      inversion_total: parseFloat(inversion),
      forma_pago: formaPago,
      vigencia,
      estado
    };

    try {
      const url = '/api/cotizaciones';
      const method = cotizacionAEditar ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        if (onSaveSuccess) onSaveSuccess();
        onClose();
      } else {
        const resData = await response.json();
        setErrorMsg(resData.error || 'Error al guardar la cotización.');
      }
    } catch (err) {
      console.error('Error saving quote:', err);
      setErrorMsg('Error de red.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="cotizacion-titulo" className="a-box max-h-[90vh] w-full max-w-3xl overflow-y-auto shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-2xl border-b border-line/10 px-6 py-4" style={{ background: 'rgb(var(--c-surface))' }}>
          <div>
            <h2 id="cotizacion-titulo" className="text-2xl font-bold text-ink">
              {cotizacionAEditar ? `Editar cotización (${cotizacionAEditar.folio})` : 'Nueva cotización'}
            </h2>
            <p className="text-sm text-ink-2">Cliente: <span className="font-semibold text-ink">{cliente.nombre}</span> ({cliente.correo})</p>
          </div>
          <button type="button" onClick={onClose} className="a-icon" aria-label="Cerrar">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {errorMsg && (
            <p role="alert" className="rounded-[10px] bg-err/10 px-4 py-3 font-medium text-err">{errorMsg}</p>
          )}

          <label className="block">
            <span className="a-label">Título del proyecto *</span>
            <input type="text" value={titulo} onChange={e => setTitulo(e.target.value)} required className="a-input" />
          </label>
          <label className="block">
            <span className="a-label">Descripción general</span>
            <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={3} className="a-input" />
          </label>

          <fieldset>
            <div className="mb-1.5 flex items-center justify-between gap-4">
              <legend className="a-label !mb-0 float-left">Alcances (entregables)</legend>
              <button type="button" onClick={handleAddAlcance} className="a-btn">Agregar</button>
            </div>
            <div className="space-y-2">
              {alcances.map((alcance, index) => (
                <div key={index} className="flex gap-2">
                  <input type="text" value={alcance} onChange={e => handleChangeAlcance(e.target.value, index)} className="a-input flex-1" aria-label={`Alcance ${index + 1}`} placeholder={`Alcance ${index + 1}`} />
                  {alcances.length > 1 && (
                    <button type="button" onClick={() => handleRemoveAlcance(index)} className="a-icon" aria-label={`Eliminar alcance ${index + 1}`}>✕</button>
                  )}
                </div>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="a-label">Tiempo de desarrollo estimado</span>
            <input type="text" value={tiempoDesarrollo} onChange={e => setTiempoDesarrollo(e.target.value)} className="a-input" placeholder="Ej: 4 a 6 semanas" />
          </label>
          <label className="block">
            <span className="a-label">Consideraciones adicionales (hosting, mantenimiento, etc.)</span>
            <textarea value={notasAdicionales} onChange={e => setNotasAdicionales(e.target.value)} rows={3} className="a-input" />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="a-label">Inversión ($ MXN) *</span>
            <input type="number" step="0.01" value={inversion} onChange={e => setInversion(e.target.value)} required className="a-input" />
          </label>
          <label className="block">
            <span className="a-label">Forma de pago</span>
            <input type="text" value={formaPago} onChange={e => setFormaPago(e.target.value)} className="a-input" />
          </label>
          <label className="block">
            <span className="a-label">Vigencia</span>
            <input type="text" value={vigencia} onChange={e => setVigencia(e.target.value)} className="a-input" />
          </label>
          <label className="block">
            <span className="a-label">Estado</span>
            <select value={estado} onChange={e => setEstado(e.target.value)} className="a-input">
              <option value="Borrador">Borrador</option>
              <option value="Enviada">Enviada</option>
              <option value="Aceptada">Aceptada</option>
              <option value="Rechazada">Rechazada</option>
            </select>
          </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-line/10 pt-4">
            <button type="button" onClick={onClose} className="a-btn">Cancelar</button>
            <button type="submit" disabled={loading} className="a-btn a-btn-primary">{loading ? 'Guardando…' : cotizacionAEditar ? 'Guardar cambios' : 'Crear cotización'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
