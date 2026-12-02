"use client";

import { useEffect, useState } from "react";
import MenuVendedor from "../MenuVendedor";
import { fetchProductos } from "@/lib/productosApi";
type Producto = { id: string; categoria: string };
type Categoria = { nombre: string; cantidad: number };

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export default function CategoriasVendedor() {
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProductos()
            .then((respuesta) => {
                if (!respuesta.ok) throw new Error();
                return respuesta.json();
            })
            .then((productos: Producto[]) => {
                const cantidades = productos.reduce<Record<string, number>>(
                    (resultado, producto) => {
                        resultado[producto.categoria] = (resultado[producto.categoria] ?? 0) + 1;
                        return resultado;
                    },
                    {}
                );

                setCategorias(
                    Object.entries(cantidades)
                        .map(([nombre, cantidad]) => ({ nombre, cantidad }))
                        .sort((a, b) => a.nombre.localeCompare(b.nombre))
                );
            })
            .catch(() => setError("No fue posible conectarse con la API"));
    }, []);

    return (
        <MenuVendedor activo="categorias">
            <div className="mt-4">
                <h4 className="card-title">Categorias</h4>
                <p className="card-text">Listado de categorias</p>

                <ul className="nav nav-tabs">
                    <li className="nav-item">
                        <span className="nav-link active">Listado de categorias</span>
                    </li>
                </ul>

                <div className="card text-start mt-3">
                    <div className="card-body">
                        {error && <p className="text-danger">{error}</p>}
                        <div className="table-responsive small">
                            <table className="table table-striped table-sm table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Categoria</th>
                                        <th>Cantidad de productos</th>
                                        <th>Disponible</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categorias.map((categoria, indice) => (
                                        <tr key={categoria.nombre}>
                                            <td>{indice + 1}</td>
                                            <td>{categoria.nombre}</td>
                                            <td>{categoria.cantidad}</td>
                                            <td>true</td>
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
