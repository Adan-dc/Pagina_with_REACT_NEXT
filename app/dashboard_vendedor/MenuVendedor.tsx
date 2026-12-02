import Link from "next/link";

type Seccion = "dashboard" | "ordenes" | "productos" | "categorias";

type Propiedades = {
    activo: Seccion;
    children: React.ReactNode;
};

export default function MenuVendedor({ activo, children }: Propiedades) {
    function clase(seccion: Seccion) {
        return `nav-link nav-menu d-flex gap-2 ${
            activo === seccion ? "nav-active" : ""
        }`;
    }

    return (
        <div className="Dashboard">
            <header
                className="navbar sticky-top bg-dark flex-md-nowrap p-0 shadow"
                data-bs-theme="dark"
            >
                <Link
                    className="navbar-brand col-md-3 col-lg-2 me-0 px-3 fs-6 text-white"
                    href="/dashboard_vendedor"
                >
                    Botilleria J&C
                </Link>
            </header>

            <div className="container-fluid">
                <div className="row">
                    <aside className="sidebar border border-right col-md-3 col-lg-2 p-0 bg-body-tertiary">
                        <div
                            className="offcanvas-md offcanvas-start bg-body-tertiary"
                            tabIndex={-1}
                            id="sidebarMenu"
                            aria-labelledby="sidebarMenuLabel"
                        >
                            <div className="offcanvas-header">
                                <h5 className="offcanvas-title" id="sidebarMenuLabel">
                                    Botilleria J&C
                                </h5>
                            </div>

                            <div className="offcanvas-body d-md-flex flex-column p-0 pt-lg-3 overflow-y-auto">
                                <ul className="nav flex-column">
                                    <li className="nav-item mx-2">
                                        <Link href="/dashboard_vendedor" className={clase("dashboard")}>
                                            <i className="bi bi-house-fill"></i>
                                            Dashboard
                                        </Link>
                                    </li>
                                    <li className="nav-item mx-2">
                                        <Link href="/dashboard_vendedor/ordenes" className={clase("ordenes")}>
                                            <i className="bi bi-file-earmark"></i>
                                            Ordenes
                                        </Link>
                                    </li>
                                    <li className="nav-item mx-2">
                                        <Link href="/dashboard_vendedor/productos" className={clase("productos")}>
                                            <i className="bi bi-cart"></i>
                                            Productos
                                        </Link>
                                    </li>
                                    <li className="nav-item mx-2">
                                        <Link href="/dashboard_vendedor/categorias" className={clase("categorias")}>
                                            <i className="bi bi-list-ul"></i>
                                            Categorías
                                        </Link>
                                    </li>
                                </ul>

                                <hr className="my-3" />

                                <ul className="nav flex-column mb-auto">
                                    <li className="nav-item mt-2 mx-2">
                                        <Link className="mx-4 text-center d-flex gap-2 btn btn-dark" href="/">
                                            <i className="bi bi-shop"></i>
                                            <strong>Tienda</strong>
                                        </Link>
                                    </li>
                                    <li className="nav-item mt-2 mx-2">
                                        <a className="mx-4 text-center d-flex gap-2 btn btn-danger" href="/auth/logout">
                                            <i className="bi bi-door-closed"></i>
                                            Cerrar Sesión
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </aside>

                    <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 mb-3">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
