"use client";

import { useEffect, useState } from "react";
import MenuVendedor from "../MenuVendedor";

type Producto = {
    id: string;
    nombre: string;
    categoria: string;
    descripcion?: string;
    precio: number;
    stock: number;
    imagen?: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

function formatearPrecio(precio: number) {
    return precio.toLocaleString("es-CL", {
        style: "currency",
        currency: "CLP",
    });
}

export default function ProductosVendedor() {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [categoria, setCategoria] = useState("TODAS");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch(`${API_URL}/productos`)
            .then((respuesta) => {
                if (!respuesta.ok) throw new Error();
                return respuesta.json();
            })
            .then((datos: Producto[]) => setProductos(datos))
            .catch(() => setError("No fue posible conectarse con la API"))
            .finally(() => setCargando(false));
    }, []);

    const categorias = Array.from(
        new Set(productos.map((producto) => producto.categoria))
    ).sort();

    const productosFiltrados = categoria === "TODAS"
        ? productos
        : productos.filter((producto) => producto.categoria === categoria);

    return (
        <MenuVendedor activo="productos">
            <div className="mt-4">
                <h4 className="card-title">Productos</h4>
                <p className="card-text">Listado de productos y existencias</p>

                <ul className="nav nav-tabs">
                    <li className="nav-item">
                        <span className="nav-link active">Listado de productos</span>
                    </li>
                </ul>

                <div className="row mt-3 mb-3">
                    <div className="col-md-4">
                        <label htmlFor="categoria" className="form-label">
                            Filtrar productos por categoría
                        </label>
                        <select
                            id="categoria"
                            className="form-select"
                            value={categoria}
                            onChange={(evento) => setCategoria(evento.target.value)}
                        >
                            <option value="TODAS">Todas las categorías</option>
                            {categorias.map((item) => (
                                <option key={item} value={item}>{item}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="card text-start">
                    <div className="card-body">
                        <div className="table-responsive small">
                            <table className="table table-striped table-sm table-hover">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Imagen</th>
                                        <th>Producto</th>
                                        <th>Categoría</th>
                                        <th>Descripción</th>
                                        <th>Precio</th>
                                        <th>Disponibilidad</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cargando ? (
                                        <tr><td colSpan={7}>Cargando productos...</td></tr>
                                    ) : error ? (
                                        <tr><td colSpan={7} className="text-danger">{error}</td></tr>
                                    ) : productosFiltrados.map((producto, indice) => (
                                        <tr key={producto.id}>
                                            <td>{indice + 1}</td>
                                            <td>
                                                {producto.imagen ? (
                                                    <img src={producto.imagen} alt={producto.nombre} width="50" height="50" style={{ objectFit: "cover" }} />
                                                ) : "Sin imagen"}
                                            </td>
                                            <td>{producto.nombre}</td>
                                            <td>{producto.categoria}</td>
                                            <td>{producto.descripcion ?? "Sin descripción"}</td>
                                            <td>{formatearPrecio(producto.precio)}</td>
                                            <td>
                                                {producto.stock > 0 ? (
                                                    <span className="badge bg-success">{producto.stock} disponibles</span>
                                                ) : (
                                                    <span className="badge bg-danger">Agotado</span>
                                                )}
                                            </td>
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
