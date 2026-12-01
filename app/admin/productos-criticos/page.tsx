import { Suspense } from "react";
import Link from "next/link";

interface Inventario {
    productoId: number;
    stockDisponible: number;
    stockCritico: number;
}

interface Producto {
    id: number;
    nombre: string;
    categoriaid: number | null;
    imagen: string | null;
}

interface Categoria {
    id: number;
    nombre: string;
}

async function FilasProductosCriticos() {
    try {
        const [respuestaInventario, respuestaProductos, respuestaCategorias] = await Promise.all([
            fetch("http://localhost:8086/api/inventario/critico", { cache: "no-store" }),
            fetch("http://localhost:8085/api/v1/productos", { cache: "no-store" }),
            fetch("http://localhost:8084/api/categorias", { cache: "no-store" })
        ]);

        if (!respuestaInventario.ok || !respuestaProductos.ok || !respuestaCategorias.ok) {
            throw new Error("Error al cargar los datos");
        }

        const inventarios: Inventario[] = await respuestaInventario.json();
        const productos: Producto[] = await respuestaProductos.json();
        const categorias: Categoria[] = await respuestaCategorias.json();

        if (inventarios.length === 0) {
            return (
                <tr>
                    <td colSpan={7} className="text-center">No hay productos críticos.</td>
                </tr>
            );
        }

        return (
            <>
                {inventarios.map((inventario) => {
                    const producto = productos.find(p => p.id === inventario.productoId);
                    const categoria = categorias.find(c => c.id === producto?.categoriaid);

                    return (
                        <tr key={inventario.productoId}>
                            <th scope="row">{inventario.productoId}</th>
                            <td>
                                {producto?.imagen ? (
                                    <img
                                        src={`http://localhost:8085/api/v1/productos/${producto.id}/imagen`}
                                        alt={producto.nombre}
                                        width={50}
                                        height={50}
                                        style={{ objectFit: "contain" }}
                                    />
                                ) : "Sin imagen"}
                            </td>
                            <td>{producto?.nombre ?? "Producto no encontrado"}</td>
                            <td>{categoria?.nombre ?? "Sin categoría"}</td>
                            <td className="text-center">{inventario.stockDisponible}</td>
                            <td className="text-center">{inventario.stockCritico}</td>
                            <td className="text-center">
                                {inventario.stockDisponible === 0 ? (
                                    <span className="badge bg-dark">AGOTADO</span>
                                ) : inventario.stockDisponible <= 2 ? (
                                    <span className="badge bg-danger">
                                        DISPONIBLES ({inventario.stockDisponible})
                                    </span>
                                ) : (
                                    <span className="badge bg-warning text-dark">SOLICITAR PRODUCTOS</span>
                                )}
                            </td>
                        </tr>
                    );
                })}
            </>
        );
    } catch (error) {
        console.error("Error al cargar productos críticos:", error);
        return (
            <tr>
                <td colSpan={7} className="text-center text-danger">
                    No se pudieron cargar los datos.
                </td>
            </tr>
        );
    }
}

export default function ProductosCriticos() {
    return (
        <div className="Dashboard Dashboard_Productos ProductosCriticos">

            <header className="navbar sticky-top bg-dark p-3">
                <Link href="/dashboard" className="text-white text-decoration-none">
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
                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 ProductosCriticos">
                        <div className="mt-4">

                            <h4 className="card-title">Productos</h4>
                            <p className="card-text">Listado de productos</p>

                            
                                <ul className="nav nav-tabs">
                                    <li className="nav-item">
                                        <Link href="/dashboard_productos" className="nav-link">
                                            Listado de productos
                                        </Link>
                                    </li>
                                    <li className="nav-item">
                                        <Link href="/admin/productos-criticos" className="nav-link active">
                                            Productos Críticos
                                        </Link>
                                    </li>
                                    <li className="nav-item">
                                        <Link href="/admin/productos-reporte" className="nav-link">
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


                            <div className="card text-start">
                                <div className="card-body">

                                    <div className="table-responsive small">
                                        <table className="table table-sm table-hover">
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Imagen</th>
                                                    <th>Producto</th>
                                                    <th>Categoría</th>
                                                    <th className="text-center">Stock</th>
                                                    <th className="text-center">Stock Crítico</th>
                                                    <th className="text-center">Estado</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <Suspense fallback={
                                                    <tr>
                                                        <td colSpan={7} className="text-center">
                                                            Cargando inventario...
                                                        </td>
                                                    </tr>
                                                }>
                                                    <FilasProductosCriticos />
                                                </Suspense>
                                            </tbody>

                                        </table>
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
