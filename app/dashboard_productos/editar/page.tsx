import { Suspense } from "react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ProteccionAdmin from "@/app/components/ProteccionAdmin";

const API_PRODUCTOS = "http://localhost:8085/api/v1/productos";
const API_CATEGORIAS = "http://localhost:8084/api/categorias";
const API_INVENTARIO = "http://localhost:8086/api/inventario";
const RUTA = "/dashboard_productos/editar";

interface Producto {
    id: number;
    codigo: string | null;
    nombre: string;
    descripcion: string | null;
    precio: number;
    oferta: number;
    categoriaid: number | null;
    imagen: string | null;
}

interface Categoria {
    id: number;
    nombre: string;
}

interface Inventario {
    id?: number;
    Id?: number;
    productoId: number;
    stockDisponible: number;
    stockCritico: number;
}

type Parametros = Promise<{ id?: string; estado?: string }>;

function entero(valor: FormDataEntryValue | null): number {
    if (typeof valor !== "string" || valor.trim() === "") return NaN;
    return Number(valor);
}

function idValido(id: number): boolean {
    return Number.isSafeInteger(id) && id > 0;
}

async function consultar<T>(url: string): Promise<T> {
    const respuesta = await fetch(url, { cache: "no-store" });
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al consultar ${url}`);
    return respuesta.json();
}

async function obtenerInventario(productoId: number): Promise<Inventario | null> {
    const respuesta = await fetch(`${API_INVENTARIO}/producto/${productoId}`, { cache: "no-store" });
    if (respuesta.status === 404) return null;
    if (!respuesta.ok) throw new Error("No se pudo consultar el inventario");
    const inventario: Inventario = await respuesta.json();
    if (inventario.productoId !== productoId || !idValido(inventario.id ?? inventario.Id ?? NaN)) {
        throw new Error("El inventario recibido no es válido");
    }
    return inventario;
}

async function guardarCambios(formData: FormData) {
    "use server";

    await ProteccionAdmin({ children: null });

    const id = entero(formData.get("productoId"));
    const nombre = String(formData.get("nombre") ?? "").trim();
    const descripcion = String(formData.get("descripcion") ?? "").trim();
    const precio = entero(formData.get("precio"));
    const categoriaid = entero(formData.get("categoriaid"));
    const stockDisponible = entero(formData.get("stockDisponible"));
    const stockCritico = entero(formData.get("stockCritico"));
    const archivo = formData.get("archivo");

    if (!idValido(id) || !idValido(categoriaid) || !nombre || !descripcion ||
        ![precio, stockDisponible, stockCritico].every(n => Number.isInteger(n) && n >= 0 && n <= 2147483647)) {
        redirect(`${RUTA}?${idValido(id) ? `id=${id}&` : ""}estado=datos`);
    }

    let estado = "error";
    try {
        // Consultamos el producto original para conservar código y oferta.
        const [producto, categorias, inventario] = await Promise.all([
            consultar<Producto>(`${API_PRODUCTOS}/${id}`),
            consultar<Categoria[]>(API_CATEGORIAS),
            obtenerInventario(id)
        ]);

        if (!categorias.some(c => c.id === categoriaid)) {
            estado = "datos";
        } else {
            const respuestaProducto = await fetch(`${API_PRODUCTOS}/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    codigo: producto.codigo,
                    nombre,
                    descripcion,
                    precio,
                    oferta: producto.oferta,
                    categoriaid
                })
            });
            if (!respuestaProducto.ok) throw new Error("No se pudo actualizar el producto");

            estado = "inventario";
            const inventarioId = inventario?.id ?? inventario?.Id;
            const respuestaInventario = await fetch(
                inventario ? `${API_INVENTARIO}/${inventarioId}` : API_INVENTARIO,
                {
                    method: inventario ? "PATCH" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(inventario
                        ? { stockDisponible, stockCritico }
                        : { productoId: id, stockDisponible, stockCritico })
                }
            );
            if (!respuestaInventario.ok) throw new Error("No se pudo guardar el inventario");
            estado = "correcto";

            // Si no se selecciona una imagen nueva, se conserva la anterior.
            if (archivo instanceof File && archivo.size > 0) {
                estado = "imagen";
                const datosImagen = new FormData();
                datosImagen.append("archivo", archivo);
                const respuestaImagen = await fetch(`${API_PRODUCTOS}/${id}/imagen`, {
                    method: "POST",
                    body: datosImagen
                });
                if (respuestaImagen.ok) estado = "correcto";
            }
        }
    } catch (error) {
        console.error("Error al editar producto e inventario:", error);
    }

    revalidatePath(RUTA);
    revalidatePath("/dashboard_productos");
    revalidatePath("/dashboard_categoria");
    revalidatePath("/dashboard");
    revalidatePath("/admin/productos-criticos");
    revalidatePath("/categorias");
    redirect(`${RUTA}?id=${id}&estado=${estado}`);
}

async function FormularioEditar({ searchParams }: { searchParams: Parametros }) {
    const { id, estado } = await searchParams;
    const idSeleccionado = Number(id);
    let productos: Producto[];
    let categorias: Categoria[];

    try {
        [productos, categorias] = await Promise.all([
            consultar<Producto[]>(API_PRODUCTOS),
            consultar<Categoria[]>(API_CATEGORIAS)
        ]);
    } catch (error) {
        console.error("Error al cargar productos y categorías:", error);
        return <p className="text-danger">No se pudieron cargar los productos o categorías. Comprueba los microservicios.</p>;
    }

    const producto = idValido(idSeleccionado)
        ? productos.find(p => p.id === idSeleccionado)
        : undefined;
    let inventario: Inventario | null = null;
    let errorInventario = false;
    if (producto) {
        try {
            inventario = await obtenerInventario(producto.id);
        } catch (error) {
            console.error("Error al consultar inventario:", error);
            errorInventario = true;
        }
    }

    const mensajes: Record<string, string> = {
        correcto: "Producto e inventario actualizados correctamente.",
        datos: "Revisa los datos y la categoría seleccionada.",
        error: "No se confirmó la actualización del producto. Comprueba los datos antes de reintentar.",
        inventario: "Producto actualizado, pero no se confirmó el guardado del inventario. Revisa el stock antes de reintentar.",
        imagen: "Producto e inventario actualizados, pero no se confirmó la subida de la imagen."
    };
    const mensaje = estado ? mensajes[estado] : undefined;

    return (
        <>
            {mensaje && (
                <div className={`alert ${estado === "correcto" ? "alert-success" : "alert-warning"}`}>
                    {mensaje}
                </div>
            )}

            <form action={RUTA} method="get" className="mb-4">
                <div className="mb-3 col-6 col-md-4">
                    <label htmlFor="productoSeleccionado" className="form-label">Producto<small className="text-danger">*</small></label>
                    <select className="form-select" id="productoSeleccionado" name="id" defaultValue={producto?.id ?? ""} required>
                        <option value="" disabled>Selecciona un producto</option>
                        {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} (ID: {p.id})</option>)}
                    </select>
                </div>
                <button className="btn btn-primary" type="submit" disabled={productos.length === 0}>Cargar producto</button>
            </form>

            {productos.length === 0 && <p>No hay productos registrados.</p>}
            {id !== undefined && !producto && <p className="text-danger">Producto no encontrado.</p>}
            {errorInventario && <p className="text-danger">No se pudo consultar el inventario. Comprueba el microservicio antes de editar.</p>}

            {producto && !errorInventario && (
                <form action={guardarCambios} key={producto.id}>
                    <input type="hidden" name="productoId" value={producto.id}/>
                    {!inventario && <p className="text-warning">Este producto no tiene inventario. Se registrará al guardar.</p>}
                    <div className="mb-3">
                        <label htmlFor="productName" className="form-label">Nombre del Producto<small className="text-danger">*</small></label>
                        <input type="text" className="form-control" id="productName" name="nombre" defaultValue={producto.nombre} required/>
                    </div>
                    <div className="mb-3">
                        <label htmlFor="productDescription" className="form-label">Descripción<small className="text-danger">*</small></label>
                        <textarea className="form-control" id="productDescription" name="descripcion" rows={3} defaultValue={producto.descripcion ?? ""} required/>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-6 col-md-4">
                            <label htmlFor="productPrice" className="form-label">Precio<small className="text-danger">*</small></label>
                            <input type="number" className="form-control" id="productPrice" name="precio" defaultValue={producto.precio} min={0} max={2147483647} step={1} required/>
                        </div>
                        <div className="mb-3 col-6 col-md-4">
                            <label htmlFor="stockDisponible" className="form-label">Stock<small className="text-danger">*</small></label>
                            <input type="number" className="form-control" id="stockDisponible" name="stockDisponible" defaultValue={inventario?.stockDisponible ?? 0} min={0} max={2147483647} step={1} required/>
                        </div>
                        <div className="mb-3 col-6 col-md-4">
                            <label htmlFor="stockCritico" className="form-label">Stock crítico<small className="text-danger">*</small></label>
                            <input type="number" className="form-control" id="stockCritico" name="stockCritico" defaultValue={inventario?.stockCritico ?? 5} min={0} max={2147483647} step={1} required/>
                        </div>
                        <div className="mb-3 col-6 col-md-4">
                            <label htmlFor="productCategory" className="form-label">Categoría<small className="text-danger">*</small></label>
                            <select className="form-select" id="productCategory" name="categoriaid" defaultValue={categorias.some(c => c.id === producto.categoriaid) ? producto.categoriaid ?? "" : ""} required>
                                <option value="" disabled>Seleccione una categoría</option>
                                {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                            </select>
                        </div>
                        <div className="mb-3 col-6 col-md-4">
                            <label className="form-label" htmlFor="disponibilidad">Disponibilidad actual</label>
                            <input id="disponibilidad" className="form-control" value={inventario ? (inventario.stockDisponible > 0 ? "Disponible" : "Agotado") : "Sin inventario"} readOnly/>
                            <small>Se calcula a partir del stock guardado.</small>
                        </div>
                    </div>
                    <div className="mb-3">
                        <label htmlFor="productImage" className="form-label">Imagen del Producto</label>
                        {producto.imagen && <div className="mb-2"><img src={`${API_PRODUCTOS}/${producto.id}/imagen`} alt={producto.nombre} width={80} height={80} style={{objectFit: "contain"}}/></div>}
                        <input type="file" className="form-control" id="productImage" name="archivo" accept="image/*"/>
                        <small>Déjalo vacío para conservar la imagen actual. Usa archivos pequeños (menos de 800 KB).</small>
                    </div>
                    <div className="text-end">
                        <button type="submit" className="btn btn-primary" disabled={categorias.length === 0}>Guardar</button>
                    </div>
                </form>
            )}
        </>
    );
}

export default function Dashboard_Productos_Editar({ searchParams }: { searchParams: Parametros }) {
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
                                      <a className="nav-link nav-menu d-flex gap-2 nav-active" href="/dashboard_productos">
                                          <i className="bi bi-cart"></i>
                                          Productos
                                      </a>
                                  </li>
                                  <li className="nav-item mx-2">
                                      <a className="nav-link nav-menu d-flex gap-2" href="/dashboard_categoria">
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
                                <a href="/dashboard_productos" className="text-secondary me-2 decoration-none">
                                    <i className="bi bi-arrow-left-circle-fill"></i>
                                </a>
                                Editar producto
                            </h4>
                        </div>
                        <div className="card text-start">
                            <div className="card-body">
                                <Suspense fallback={<p>Cargando productos...</p>}>
                                    <FormularioEditar searchParams={searchParams}/>
                                </Suspense>
                            </div>
                        </div>
                    </div>
                </main>
              </div>
            </div>
          </div>
        )
      }
