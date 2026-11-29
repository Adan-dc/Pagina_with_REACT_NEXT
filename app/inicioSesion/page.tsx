import Link from "next/link";


export default function InicioSesion() {
    return (
        <main className="InicioSesion">
            <nav className="navbar navbar-expand-lg bg-body-tertiary">
                <div className="container-fluid">
                    <Link href="/" className="navbar-brand fw-bold">
                        Botillería J&C
                    </Link>

                    <div className="d-flex">
                        <Link href="/" className="btn btn-outline-primary">
                            Volver a la tienda
                        </Link>
                    </div>
                </div>
            </nav>

            <div className="container mt-5 pb-5">
                <div className="row justify-content-center">
                    <div className="col-lg-9">
                        <div className="card shadow-sm">
                            <div className="card-body row p-4">

                                <div className="col-md-6 d-none d-md-flex align-items-center justify-content-center">
                                    <div className="text-center">
                                        <h3 className="fw-bold mb-3">
                                            Bienvenido a J&C
                                        </h3>
                                        <p className="text-muted">
                                            Ingresa con tu cuenta para acceder
                                            a las funciones correspondientes.
                                        </p>
                                        <div className="display-1">
                                            🛒
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <h2 className="mb-4 text-center">
                                        Iniciar Sesión
                                    </h2>

                                    <a href="/auth/login?returnTo=/sincronizar-cuenta" className="btn btn-primary w-100">
                                        <strong>INICIAR SESIÓN</strong>
                                    </a>
                                    <a href="/auth/logout" className="btn btn-outline-secondary w-100 mt-2">
                                        <strong>CERRAR SESIÓN</strong>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
