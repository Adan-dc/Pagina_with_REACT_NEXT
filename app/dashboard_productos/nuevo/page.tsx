import { Suspense } from "react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import ProteccionAdmin from "@/app/components/ProteccionAdmin";

const API_PRODUCTOS = "http://localhost:8085/api/v1/productos";
const API_CATEGORIAS = "http://localhost:8084/api/categorias";
const API_INVENTARIO = "http://localhost:8086/api/inventario";
const RUTA = "/dashboard_productos/nuevo";

interface Categoria {
    id: number;
    nombre: string;
}

type Parametros = Promise<{ estado?: string; productoId?: string }>;

function entero(valor: FormDataEntryValue | null): number {
    if (typeof valor !== "string" || valor.trim() === "") return NaN;
    return Number(valor);
}

async function obtenerCategorias(): Promise<Categoria[]> {
    const respuesta = await fetch(API_CATEGORIAS, { cache: "no-store" });
    if (!respuesta.ok) throw new Error("No se pudieron cargar las categorías");
    return respuesta.json();
}

async function guardarProducto(formData: FormData) {
    "use server";

    await ProteccionAdmin({ children: null });

    const codigo = String(formData.get("codigo") ?? "").trim();
    const nombre = String(formData.get("nombre") ?? "").trim();
    const descripcion = String(formData.get("descripcion") ?? "").trim();
    const precio = entero(formData.get("precio"));
    const categoriaid = entero(formData.get("categoriaid"));
    const stockDisponible = entero(formData.get("stockDisponible"));
    const stockCritico = entero(formData.get("stockCritico"));
    const archivo = formData.get("archivo");

    if (codigo.length < 3 || !nombre || !descripcion ||
        !Number.isSafeInteger(categoriaid) || categoriaid <= 0 ||
        ![precio, stockDisponible, stockCritico].every(
            n => Number.isInteger(n) && n >= 0 && n <= 2147483647
        )) {
        redirect(`${RUTA}?estado=datos`);
    }

    let estado = "error";
    let productoId: number | undefined;

    try {
        const categorias = await obtenerCategorias();
        if (!categorias.some(c => c.id === categoriaid)) {
            estado = "datos";
        } else {
            const respuestaProducto = await fetch(API_PRODUCTOS, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ codigo, nombre, descripcion, precio, oferta: 0, categoriaid })
            });

            if (!respuestaProducto.ok) throw new Error("No se pudo crear el producto");

            const producto = await respuestaProducto.json();
            if (!Number.isSafeInteger(producto.id) || producto.id <= 0) {
                throw new Error("El servicio no devolvió un ID válido");
            }
            productoId = producto.id;
            estado = "inventario";

            const respuestaInventario = await fetch(API_INVENTARIO, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productoId, stockDisponible, stockCritico })
            });

            if (respuestaInventario.status === 409) {
                estado = "duplicado";
            } else if (respuestaInventario.ok) {
                estado = "correcto";
            }

            if (estado === "correcto" && archivo instanceof File && archivo.size > 0) {
                estado = "imagen";
                const datosImagen = new FormData();
                datosImagen.append("archivo", archivo);
                const respuestaImagen = await fetch(`${API_PRODUCTOS}/${productoId}/imagen`, {
                    method: "POST",
                    body: datosImagen
                });
                if (respuestaImagen.ok) estado = "correcto";
            }
        }
    } catch (error) {
        console.error("Error al guardar producto e inventario:", error);
    }

    revalidatePath("/dashboard_productos");
    revalidatePath(RUTA);
    revalidatePath("/dashboard_categoria");
    revalidatePath("/categorias");
    revalidatePath("/dashboard");
    revalidatePath("/admin/productos-criticos");

    redirect(`${RUTA}?estado=${estado}${productoId ? `&productoId=${productoId}` : ""}`);
}

async function FormularioProducto({ searchParams }: { searchParams: Parametros }) {
    const { estado, productoId } = await searchParams;
    let categorias: Categoria[] = [];
    let errorCategorias = false;
    try {
        categorias = await obtenerCategorias();
    } catch {
        errorCategorias = true;
    }

    const mensajes: Record<string, string> = {
        correcto: `Producto ${productoId ?? ""} e inventario guardados correctamente.`,
        datos: "Revisa los datos y la categoría seleccionada.",
        error: "No se confirmó la creación del producto. Revisa la API de productos antes de volver a enviar.",
        inventario: `Producto ${productoId ?? ""} creado, pero no se confirmó su inventario. Revisa el inventario por su ID de producto; no vuelvas a crear el producto.`,
        duplicado: `Producto ${productoId ?? ""} creado, pero ya existe un inventario asociado. Comprueba su stock antes de actualizarlo.`,
        imagen: `Producto ${productoId ?? ""} e inventario guardados, pero no se confirmó la subida de la imagen.`
    };
    const mensaje = estado ? mensajes[estado] : undefined;

    return (
        <>
            {mensaje && (
                <div className={`alert ${estado === "correcto" ? "alert-success" : "alert-warning"}`}>
                    {mensaje}
                </div>
            )}
            {errorCategorias && <p className="text-danger">No se pudieron cargar las categorías.</p>}
            {!errorCategorias && categorias.length === 0 && <p>No hay categorías registradas.</p>}
            <form action={guardarProducto}>
                <div className="mb-3">
                    <label htmlFor="productCode" className="form-label">Código<small className="text-danger">(minimo 3 letras)</small></label>
                    <input type="text" className="form-control" id="productCode" name="codigo" minLength={3} placeholder="Ingrese el codigo del producto" required/>
                </div>

                <div className="mb-3">
                    <label htmlFor="productName" className="form-label">Nombre del Producto<small className="text-danger">*</small></label>
                    <input type="text" className="form-control" id="productName" name="nombre" placeholder="Ingrese el nombre del producto" required/>
                </div>

                <div className="mb-3">
                    <label htmlFor="productDescription" className="form-label">Descripción<small className="text-danger">*</small></label>
                    <textarea className="form-control" id="productDescription" name="descripcion" rows={3} placeholder="Ingrese una descripción del producto" required></textarea>
                </div>
                <div className="row">
                    <div className="mb-3 col-6 col-md-4">
                        <label htmlFor="productPrice" className="form-label">Precio<small className="text-danger">*</small></label>
                        <input type="number" className="form-control" id="productPrice" name="precio" min={0} max={2147483647} step={1} placeholder="Ingrese el precio del producto" required/>
                    </div>

                    <div className="mb-3 col-6 col-md-4">
                        <label htmlFor="productStock" className="form-label">Stock<small className="text-danger">*</small></label>
                        <input type="number" className="form-control" id="productStock" name="stockDisponible" min={0} max={2147483647} step={1} placeholder="Cantidad de productos" required/>
                    </div>
                    <div className="mb-3 col-6 col-md-4">
                        <label htmlFor="productStockCritico" className="form-label">Stock crítico<small className="text-danger">*</small></label>
                        <input type="number" className="form-control" id="productStockCritico" name="stockCritico" min={0} max={2147483647} step={1} placeholder="Cantidad de productos alerta" required/>
                    </div>
                    <div className="mb-3 col-6 col-md-4">
                        <label htmlFor="productCategory" className="form-label">Categoría<small className="text-danger">*</small></label>
                        <select className="form-select" id="productCategory" name="categoriaid" defaultValue="" required disabled={categorias.length === 0}>
                            <option value="" disabled>Seleccione una categoría</option>
                            {categorias.map((categoria) => (
                                <option key={categoria.id} value={categoria.id}>
                                    {categoria.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mb-3">
                    <label htmlFor="productImage" className="form-label">Imagen del Producto</label>
                    <input type="file" className="form-control" id="productImage" name="archivo" accept="image/*"/>
                </div>

                <div className="text-end">
                    <button type="submit" className="btn btn-primary" disabled={categorias.length === 0}>Guardar</button>
                </div>
            </form>
        </>
    );
}

export default function Dashboard_Productos_Nuevo({ searchParams }: { searchParams: Parametros }) {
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
                            Crear nuevo producto
                        </h4>
                    </div>
                    <div className="card text-start">
                        <div className="card-body">
                            <Suspense fallback={<p>Cargando formulario...</p>}>
                                <FormularioProducto searchParams={searchParams} />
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