import React from 'react';

interface Cliente {
    id: string;
    nombre: string;
    correo: string;
    telefono?: string;
}

interface ListaClientesProps {
    clientes: Cliente[];
    clienteSeleccionado: Cliente | null;
    onSeleccionarCliente: (cliente: Cliente) => void;
}

export default function ListaClientesCotizaciones({
    clientes,
    clienteSeleccionado,
    onSeleccionarCliente
}: ListaClientesProps) {
    return (
        <div className="a-box max-h-72 overflow-y-auto md:max-h-[70vh]">
            <h2 className="visually-hidden">Clientes</h2>
            {clientes.length === 0 ? (
                <p className="a-empty">No hay clientes registrados.</p>
            ) : (
                clientes.map((cliente) => {
                    const isSelected = clienteSeleccionado?.id === cliente.id;
                    return (
                        <button
                            key={cliente.id}
                            type="button"
                            onClick={() => onSeleccionarCliente(cliente)}
                            aria-pressed={isSelected}
                            className={`block w-full border-b border-line/10 px-4 py-3 text-left last:border-b-0 ${isSelected ? 'bg-accent/10' : 'hover:bg-ink/5'}`}
                        >
                            <span className={`block truncate font-semibold ${isSelected ? 'text-accent' : 'text-ink'}`}>{cliente.nombre}</span>
                            <span className="block truncate text-sm text-ink-2">{cliente.correo}</span>
                        </button>
                    );
                })
            )}
        </div>
    );
}
