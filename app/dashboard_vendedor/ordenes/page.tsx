"use client";
import { fetchOrdenes } from "@/lib/ordenesApi";
import { useEffect, useState } from "react";
import MenuVendedor from "../MenuVendedor";

type Orden = {
    id: string;
    codigo: string;
    fecha: string;
    monto: number;
    comuna: string;
};

export default function OrdenesVendedor() {
    const [ordenes, setOrdenes] = useState<Orden[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchOrdenes()
            .then((respuesta) => {
                if (!respuesta.ok) throw new Error();
                return respuesta.json();
            })
            .then((datos: Orden[]) => setOrdenes(datos))
            .catch(() => setError("No se pudieron cargar las órdenes"));
    }, []);

    return (
        <MenuVendedor activo="ordenes">
            <div className="mt-4 Ordenes">
                <h4 className="card-title">Ordenes de compra</h4>
                <p className="card-text">Listado de todas las boletas emitidas.</p>

                <div className="card text-start">
                    <div className="card-body">
                        {error && <p className="text-danger">{error}</p>}
                        <div className="table-responsive small">
                            <table className="table table-striped table-sm table-hover">
                                <thead>
                                    <tr>
                                        <th>ID de Orden</th>
                                        <th>Código</th>
                                        <th>Fecha y Hora</th>
                                        <th>Monto Final</th>
                                        <th>Comuna</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ordenes.map((orden) => (
                                        <tr key={orden.id}>
                                            <td>#{orden.id}</td>
                                            <td>{orden.codigo}</td>
                                            <td>{orden.fecha}</td>
                                            <td>${Number(orden.monto || 0).toLocaleString("es-CL")}</td>
                                            <td>{orden.comuna}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </MenuVendedor>
    );
}
