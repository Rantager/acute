import React, { useEffect, useState } from 'react';
import { generarCotizacionPDF } from './GeneradorPDF';

interface Cliente {
  id: string;
  nombre: string;
  correo: string;
  telefono?: string;
}

interface Cotizacion {
  id: string;
  folio: string;
  titulo_proyecto: string;
  descripcion_proyecto?: string;
  inversion_total: number;
  estado: 'Borrador' | 'Enviada' | 'Aceptada' | 'Rechazada';
  created_at: string;
}

interface HistorialProps {
  cliente: Cliente | null;
  onEditarCotizacion: (cotizacion: Cotizacion) => void;
  onNuevaCotizacion: () => void;
}

export default function HistorialCotizaciones({
  cliente,
  onEditarCotizacion,
  onNuevaCotizacion
}: HistorialProps) {
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchCotizaciones = async () => {
    if (!cliente) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/cotizaciones?cliente_id=${cliente.id}`);
      const result = await response.json();
      if (response.ok && result.success) {
        setCotizaciones(result.data || []);
      } else {
        setCotizaciones([]);
      }
    } catch (err) {
      console.error('Error al traer cotizaciones:', err);
      setCotizaciones([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCotizaciones();
  }, [cliente]);

  const handleEliminar = async (id: string, folio: string) => {
    const confirmar = confirm(`¿Estás seguro de que deseas eliminar la cotización ${folio}?`);
    if (!confirmar) return;

    try {
      const response = await fetch(`/api/cotizaciones?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setCotizaciones(cotizaciones.filter(c => c.id !== id));
      } else {
        alert('No se pudo eliminar la cotización.');
      }
    } catch (err) {
      console.error('Error al eliminar cotización:', err);
      alert('Error de red al intentar eliminar.');
    }
  };

  if (!cliente) {
    return (
      <div className="a-box">
        <p className="a-empty">Selecciona un cliente de la lista.</p>
      </div>
    );
  }

  const badgeStyles = {
    Borrador: '!bg-ink/10 !text-ink-2',
    Enviada: '',
    Aceptada: '!bg-ok/10 !text-ok',
    Rechazada: '!bg-err/10 !text-err',
  };

  return (
    <div className="a-box min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/10 p-5">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-ink">{cliente.nombre}</h2>
          <p className="break-all text-sm text-ink-2">{cliente.correo} {cliente.telefono && `· ${cliente.telefono}`}</p>
        </div>
        <button type="button" onClick={onNuevaCotizacion} className="a-btn a-btn-primary">Nueva cotización</button>
      </div>

      {loading ? (
        <p className="a-empty">Cargando historial…</p>
      ) : cotizaciones.length === 0 ? (
        <p className="a-empty">Este cliente no tiene cotizaciones aún.</p>
      ) : (
        <ul>
          {cotizaciones.map((cot) => (
            <li key={cot.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line/10 p-5 last:border-b-0">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{cot.titulo_proyecto}</p>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-ink-2">
                  <span>{cot.folio}</span>
                  <span className={`a-tag ${badgeStyles[cot.estado] ?? badgeStyles.Borrador}`}>{cot.estado}</span>
                  <span className="font-semibold text-ink">${Number(cot.inversion_total).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => onEditarCotizacion(cot)} className="a-btn">Editar</button>
                <button type="button" onClick={() => generarCotizacionPDF(cliente, cot)} className="a-btn">PDF</button>
                <button type="button" onClick={() => handleEliminar(cot.id, cot.folio)} className="a-btn a-btn-danger">Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
