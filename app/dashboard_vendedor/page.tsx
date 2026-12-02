import Link from "next/link";
import MenuVendedor from "./MenuVendedor";

export default function DashboardVendedor() {
    return (
        <MenuVendedor activo="dashboard">
            <div className="mt-4">
                <h4 className="card-title">Dashboard vendedor</h4>
                <p className="card-text">Consulta de órdenes, productos y categorías</p>

                <div className="container dashboard-section mb-3">
                    <div className="row g-4">
                        <div className="col-6 col-md-4">
                            <div className="card text-white dashboard-card card-primary">
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="dashboard-icon"><i className="bi bi-file-earmark"></i></div>
                                        <div className="ms-5"><h5 className="card-title">Órdenes</h5></div>
                                    </div>
                                    <p className="card-text text-center mt-3">Consulta las órdenes de compra</p>
                                </div>
                            </div>
                        </div>

                        <div className="col-6 col-md-4">
                            <div className="card text-white dashboard-card card-success">
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="dashboard-icon"><i className="bi bi-box-seam"></i></div>
                                        <div className="ms-5"><h5 className="card-title">Productos</h5></div>
                                    </div>
                                    <p className="card-text text-center mt-3">Revisa productos y existencias</p>
                                </div>
                            </div>
                        </div>

                        <div className="col-6 col-md-4">
                            <div className="card text-dark dashboard-card card-warning">
                                <div className="card-body">
                                    <div className="d-flex align-items-center">
                                        <div className="dashboard-icon"><i className="bi bi-tags"></i></div>
                                        <div className="ms-5"><h5 className="card-title">Categorías</h5></div>
                                    </div>
                                    <p className="card-text text-center mt-3">Consulta las categorías disponibles</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </MenuVendedor>
    );
}

function Tarjeta({ href, icono, titulo, texto }: { href: string; icono: string; titulo: string; texto: string }) {
    return (
        <div className="col">
            <Link href={href} className="link-none">
                <div className="card h-100 card-item">
                    <div className="card-body text-center">
                        <i className={`bi ${icono} card-icon`}></i>
                        <h5 className="card-title mt-3">{titulo}</h5>
                        <p className="card-text">{texto}</p>
                    </div>
                </div>
            </Link>
        </div>
    );
}
