
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Chart from "chart.js/auto";

type Producto = { id: string; nombre: string; categoria: string; categoriaid: number | null; stock: number; stockRegistrado: boolean; stockCritico: number | null };

export default function ReporteProductos() {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [categoriasRegistradas, setCategoriasRegistradas] = useState<{id:number; nombre:string}[]>([]);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(true);
    const graficoBarras = useRef<HTMLCanvasElement>(null);
    const graficoCircular = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        fetch("/api/catalogo", {cache:"no-store"})
            .then(r => { if (!r.ok) throw new Error(); return r.json(); })
            .then(data => { setProductos(data.productos); setCategoriasRegistradas(data.categorias); })
            .catch(() => setError("No se pudieron cargar los datos reales."))
            .finally(() => setCargando(false));
    }, []);
    useEffect(() => {
        if (cargando || error) return;
        const graficos: Chart[] = [];
        const colores = ["#36a2eb", "#4bc0c0", "#ffce56", "#e74c3c", "#9966ff"];
        const conInventario = productos.filter(p => p.stockRegistrado);
        const grupos = categoriasRegistradas.map(c => ({nombre:c.nombre, cantidad:productos.filter(p => p.categoriaid === c.id).length}));
        const sinCategoria = productos.filter(p => !categoriasRegistradas.some(c => c.id === p.categoriaid)).length;
        if (sinCategoria) grupos.push({nombre:"Sin categoría",cantidad:sinCategoria});
        if (graficoBarras.current) graficos.push(new Chart(graficoBarras.current, {
            type: "bar", data: { labels: conInventario.map(p => p.nombre), datasets: [{label:"Stock disponible", data:conInventario.map(p => p.stock), backgroundColor:colores}] },
            options: {responsive:true, scales:{y:{beginAtZero:true}}}
        }));
        if (graficoCircular.current) graficos.push(new Chart(graficoCircular.current, {
            type: "pie", data: { labels: grupos.map(g => g.nombre), datasets: [{label:"Productos por categoría", data:grupos.map(g => g.cantidad), backgroundColor:colores}] }, options:{responsive:true}
        }));
        return () => { graficos.forEach(g => g.destroy()); };
    }, [productos, categoriasRegistradas, cargando, error]);

    return (
        <div className="Dashboard">
            <header
                className="navbar sticky-top bg-dark flex-md-nowrap p-0 shadow"
                data-bs-theme="dark"
            >
                <Link
                    href="/dashboard"
                    className="navbar-brand col-md-3 col-lg-2 me-0 px-3 fs-6 text-white"
                >
                    Botillería J&C
                </Link>
            </header>
                <div className="container-fluid">
                    <div className="row">

                        <aside className="sidebar border border-right col-md-3 col-lg-2 p-0 bg-body-tertiary">
                            <div className="offcanvas-md offcanvas-start bg-body-tertiary" tabIndex={-1} id="sidebarMenu">
                                <div className="offcanvas-body d-md-flex flex-column p-0 pt-lg-3 overflow-y-auto">
                                    <ul className="nav flex-column">
                                        <li className="nav-item mx-2">
                                            <a href="/dashboard" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-house-fill"></i>
                                                Dashboard
                                            </a>
                                        </li>

                                        <li className="nav-item mx-2">
                                            <a href="/admin/ordenes" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-file-earmark"></i>
                                                Órdenes
                                            </a>
                                        </li>

                                        <li className="nav-item mx-2">
                                            <a href="/dashboard_productos" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-cart"></i>
                                                Productos
                                            </a>
                                        </li>

                                        <li className="nav-item mx-2">
                                            <a href="/dashboard_categoria" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-list-ul"></i>
                                                Categorías
                                            </a>
                                        </li>

                                        <li className="nav-item mx-2">
                                            <a href="/dashboard_usuarios" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-people"></i>
                                                Usuarios
                                            </a>
                                        </li>

                                        <li className="nav-item mx-2">
                                            <a href="/admin/reportes" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-graph-up"></i>
                                                Reportes
                                            </a>
                                        </li>
                                    </ul>

                                    <hr className="my-3" />

                                    <ul className="nav flex-column mb-auto">
                                        <li className="nav-item mx-2">
                                            <a href="/admin/perfil" className="nav-link nav-menu d-flex gap-2">
                                                <i className="bi bi-person-circle"></i>
                                                Perfil
                                            </a>
                                        </li>
                                    </ul>

                                    <hr className="my-3" />

                                    <ul className="nav flex-column mb-auto">
                                        <li className="nav-item mt-2 mx-2">
                                            <a href="/" className="mx-4 text-center d-flex gap-2 btn btn-dark">
                                                <i className="bi bi-shop"></i>
                                                <strong>Tienda</strong>
                                            </a>
                                        </li>
                                        <li className="nav-item mt-2 mx-2">
                                            <a href="/auth/logout" className="mx-4 text-center d-flex gap-2 btn btn-danger">
                                                <i className="bi bi-door-closed"></i>
                                                Cerrar Sesión
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </aside>
                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 ReporteProductos">

                        <div className="mt-4">
                            <h4 className="card-title">
                                Reportes de productos e inventario
                            </h4>

                            <p className="card-text">
                                Listado de productos
                            </p>

                            
                            <ul className="nav nav-tabs">
                                <li className="nav-item">
                                    <Link href="/dashboard_productos" className="nav-link">
                                        Listado de productos
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link href="/admin/productos-criticos" className="nav-link">
                                        Productos Críticos
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link href="/admin/productos-reporte" className="nav-link active">
                                        Reportes de Productos
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link href="/dashboard_productos/nuevo" className="nav-link">
                                        Nuevo producto
                                    </Link>
                                </li>

                                <li className="nav-item">
                                    <Link href="/dashboard_productos/editar" className="nav-link">
                                        Editar Producto
                                    </Link>
                                </li>
                            </ul>

                        </div>
                        {cargando && <p>Cargando reportes...</p>}
                        {error && (
                            <div className="alert alert-danger mt-3">
                                {error}
                            </div>
                        )}

                        <p className="text-muted small mt-3">
                            Los gráficos de stock y categorías utilizan datos reales. Las métricas de ventas están pendientes de la conexión con órdenes.
                        </p>

                        <div className="container mt-3">
                            <div className="row">

                                <div className="col-md-6 mb-4">
                                    <div className="card">
                                        <div className="card-body">
                                            <h4>
                                                1. Gráfico de Barras: Stock disponible
                                            </h4>
                                            <p>
                                                Unidades disponibles de productos que tienen inventario registrado.
                                            </p>
                                            <canvas ref={graficoBarras}></canvas>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div className="card">
                                        <div className="card-body">
                                            <h4>
                                                2. Gráfico de Líneas: Tendencias de Ventas Mensuales
                                            </h4>
                                            <p>
                                                Pendiente del microservicio de órdenes.
                                            </p>
                                            <p className="text-muted">Datos de ventas no disponibles.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div className="card">
                                        <div className="card-body">
                                            <h4>
                                                3. Gráfico Circular: Distribución de Categorías
                                            </h4>
                                            <p>
                                                Cantidad real de productos por categoría.
                                            </p>
                                            <canvas ref={graficoCircular}></canvas>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6 mb-4">
                                    <div className="card">
                                        <div className="card-body">
                                            <h4>
                                                4. Gráfico de Radar: Popularidad de Productos
                                            </h4>
                                            <p>
                                                Pendiente del microservicio de órdenes.
                                            </p>
                                            <p className="text-muted">Datos de ventas no disponibles.</p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>    
    );
}
