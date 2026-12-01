import { Suspense } from "react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ProteccionAdmin from "../../components/ProteccionAdmin";

const API = "http://localhost:8084/api/categorias";
const RUTA = "/dashboard_categoria/editar";

interface Categoria {
    id: number;
    nombre: string;
    descripcion: string;
}

type Parametros = Promise<{ id?: string | string[]; error?: string }>;

async function editarCategoria(formData: FormData) {
    "use server";

    await ProteccionAdmin({ children: null });

    const id = Number(formData.get("id"));
    const nombre = String(formData.get("nombre") ?? "").trim();
    const descripcion = String(formData.get("descripcion") ?? "").trim();

    if (!Number.isSafeInteger(id) || id <= 0) redirect(`${RUTA}?error=datos`);
    if (!nombre || !descripcion) redirect(`${RUTA}?id=${id}&error=datos`);

    let guardado = false;
    try {
        const respuesta = await fetch(`${API}/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nombre, descripcion })
        });
        guardado = respuesta.ok;
    } catch {
        guardado = false;
    }

    if (!guardado) redirect(`${RUTA}?id=${id}&error=guardar`);

    revalidatePath("/dashboard_categoria");
    revalidatePath(RUTA);
    revalidatePath("/categorias");
    redirect("/dashboard_categoria");
}

async function FormularioEditar({ searchParams }: { searchParams: Parametros }) {
    const { id, error } = await searchParams;
    let categorias: Categoria[];
    try {
        const respuesta = await fetch(API, { cache: "no-store" });
        if (!respuesta.ok) throw new Error("Error al cargar categorías");
        categorias = await respuesta.json();
    } catch {
        return <div className="alert alert-danger">No se pudieron cargar las categorías.</div>;
    }

    if (categorias.length === 0) return <p>No hay categorías registradas.</p>;

    const seleccionada = typeof id === "string"
        ? categorias.find(c => c.id === Number(id))
        : undefined;

    return (
        <>
            {error && <div className="alert alert-danger" role="alert">
                {error === "datos" ? "Completa los datos correctamente." : "No se pudo guardar la categoría."}
            </div>}
            <form action={RUTA} method="get" className="mb-3">
                <div className="mb-3 col-6 col-md-4">
                    <label htmlFor="productCategory" className="form-label">Categoría a editar<small className="text-danger">*</small></label>
                    <select name="id" id="productCategory" className="form-select" defaultValue={seleccionada?.id ?? ""} required>
                        <option value="" disabled>Seleccione una categoría</option>
                        {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                </div>
                <button type="submit" className="btn btn-primary">Cargar categoría</button>
            </form>
            {id !== undefined && !seleccionada && <p className="text-danger">Categoría no encontrada.</p>}
            {seleccionada && (
                <form action={editarCategoria} key={seleccionada.id}>
                    <input type="hidden" name="id" value={seleccionada.id} />
                    <div className="mb-3">
                        <label htmlFor="productName" className="form-label">Nombre de la categoría<small className="text-danger">*</small></label>
                        <input type="text" name="nombre" id="productName" className="form-control" defaultValue={seleccionada.nombre} required />
                    </div>
                    <div className="mb-3">
                        <label htmlFor="productDescription" className="form-label">Descripción<small className="text-danger">*</small></label>
                        <textarea name="descripcion" id="productDescription" className="form-control" rows={3} defaultValue={seleccionada.descripcion} required />
                    </div>
                    <p className="small">La cantidad de productos se calcula automáticamente.</p>
                    <div className="text-end">
                        <button type="submit" className="btn btn-primary">Guardar</button>
                    </div>
                </form>
            )}
        </>
    );
}

export default function Dashboard_Categoria_Editar({ searchParams }: { searchParams: Parametros }) {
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
                            Editar Categoria
                        </h4>
                    </div>
                    <div className="card text-start">
                        <div className="card-body">
                            <Suspense fallback={<p>Cargando categorías...</p>}>
                                <FormularioEditar searchParams={searchParams} />
                            </Suspense>
                        </div>
                    </div>
                </div>
            </main>
          </div>
        </div>
      </div>
    );
}
