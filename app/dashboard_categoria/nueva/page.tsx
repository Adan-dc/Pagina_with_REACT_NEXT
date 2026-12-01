import { Suspense } from "react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ProteccionAdmin from "../../components/ProteccionAdmin";

const API = "http://localhost:8084/api/categorias";
const RUTA = "/dashboard_categoria/nueva";

type Parametros = Promise<{ error?: string }>;

async function crearCategoria(formData: FormData) {
    "use server";

    await ProteccionAdmin({ children: null });

    const nombre = String(formData.get("nombre") ?? "").trim();
    const descripcion = String(formData.get("descripcion") ?? "").trim();

    if (!nombre || !descripcion) {
        redirect(`${RUTA}?error=datos`);
    }

    let guardado = false;
    try {
        const respuesta = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, descripcion })
        });
        guardado = respuesta.ok;
    } catch {
        guardado = false;
    }

    if (!guardado) redirect(`${RUTA}?error=guardar`);

    revalidatePath("/dashboard_categoria");
    revalidatePath("/categorias");
    redirect("/dashboard_categoria");
}

async function MensajeError({ searchParams }: { searchParams: Parametros }) {
    const { error } = await searchParams;
    if (!error) return null;
    return (
        <div className="alert alert-danger" role="alert">
            {error === "datos" ? "Completa el nombre y la descripción." : "No se pudo guardar la categoría. Comprueba el microservicio."}
        </div>
    );
}

export default function Dashboard_Categoria_Nueva({ searchParams }: { searchParams: Parametros }) {
    return (
      <div className="Dashboard">
        <header className="navbar sticky-top bg-dark flex-md-nowrap p-0 shadow" data-bs-theme="dark">
          <a className="navbar-brand col-md-3 col-lg-2 me-0 px-3 fs-6 text-white" href="/dashboard">
            Botilleria J&C
          </a>
        </header>


  
        <div className="container-fluid">
          <div className="row">
            <aside className="sidebar border border-right col-md-3 col-lg-2 p-0 bg-body-tertiary">
                  <div className="offcanvas-md offcanvas-start bg-body-tertiary" tabIndex={-1} id="sidebarMenu"
                      aria-labelledby="sidebarMenuLabel">
                      <div className="offcanvas-header">
                          <h5 className="offcanvas-title" id="sidebarMenuLabel">Company name</h5>
                          <button type="button" className="btn-close" data-bs-dismiss="offcanvas"
                              data-bs-target="#sidebarMenu" aria-label="Close"></button>
                      </div>
                      <div className="offcanvas-body d-md-flex flex-column p-0 pt-lg-3 overflow-y-auto">
                          <ul className="nav flex-column">
                              <li className="nav-item mx-2">
                                  <a href="/dashboard" className="nav-link nav-menu d-flex gap-2">
                                      <i className="bi bi-house-fill"></i>
                                      Dashboard
                                  </a>
                              </li>
                              <li className="nav-item mx-2">
                                  <a className="nav-link nav-menu d-flex gap-2" href="/admin/ordenes">
                                      <i className="bi bi-file-earmark"></i>
                                      Ordenes
                                  </a>
                              </li>
                              <li className="nav-item mx-2">
                                  <a className="nav-link nav-menu d-flex gap-2" href="/dashboard_productos">
                                      <i className="bi bi-cart"></i>
                                      Productos
                                  </a>
                              </li>
                              <li className="nav-item mx-2">
                                  <a className="nav-link nav-menu d-flex gap-2 nav-active" href="/dashboard_categoria">
                                      <i className="bi bi-list-ul"></i>
                                      Categorías
                                  </a>
                              </li>
                              <li className="nav-item mx-2">
                                  <a className="nav-link nav-menu d-flex gap-2" href="/dashboard_usuarios">
                                      <i className="bi bi-people"></i>
                                      Usuarios
                                  </a>
                              </li>
                              <li className="nav-item mx-2">
                                  <a className="nav-link nav-menu d-flex gap-2" href="/admin/reportes">
                                      <i className="bi bi-graph-up"></i>
                                      Reportes
                                  </a>
                              </li>
                          </ul>
  
                          <hr className="my-3"/>
  
                          <ul className="nav flex-column mb-auto">
                              <li className="nav-item mx-2">
                                  <a className="nav-link nav-menu d-flex gap-2" href="/admin/perfil">
                                      <i className="bi bi-person-circle"></i>
                                      Perfil
                                  </a>
                              </li>
                          </ul>
  
                          <hr className="my-3"/>
  
  
                          <ul className="nav flex-column mb-auto">
                              <li className="nav-item mt-2 mx-2">
                                  <a className="mx-4 text-center d-flex gap-2 btn btn-dark" href="/">
                                      <i className="bi bi-shop"></i>
                                      <strong>Tienda</strong>
                                  </a>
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
                <div className="mt-4">
                    <div className="col-sm-12">
                        <h4>
                            <a href="/dashboard_categoria" className="text-secondary me-2 decoration-none">
                                <i className="bi bi-arrow-left-circle-fill"></i>
                            </a>
                            Crear nueva categoria
                        </h4>
                    </div>
                    <div className="card text-start">
                        <div className="card-body">
                            <Suspense fallback={null}>
                                <MensajeError searchParams={searchParams} />
                            </Suspense>
                            <form action={crearCategoria}>
                                <div className="mb-3">
                                    <label htmlFor="productName" className="form-label">Nombre de la categoría<small className="text-danger">*</small></label>
                                    <input type="text" name="nombre" className="form-control" id="productName" placeholder="Ingrese el nombre de la categoría" required />
                                </div>
                                <div className="mb-3">
                                    <label htmlFor="productDescription" className="form-label">Descripción<small className="text-danger">*</small></label>
                                    <textarea name="descripcion" className="form-control" id="productDescription" rows={3} placeholder="Ingrese una descripción de la categoría" required />
                                </div>
                                <p className="small">La cantidad de productos se calcula automáticamente.</p>
                                <div className="text-end">
                                    <button type="submit" className="btn btn-primary">Guardar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </main>
          </div>
        </div>
      </div>
    );
}
