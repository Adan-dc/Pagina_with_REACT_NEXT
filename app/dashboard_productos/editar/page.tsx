"use client";
import { useEffect, useState, type FormEvent } from "react";

type ProductoBack = {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string;
    precio: number;
    oferta: number;
    categoriaid: number;
};

export default function Dashboard_Productos_Editar() {
        const [productos, setProductos] = useState<ProductoBack[]>([]);
    const [seleccionado, setSeleccionado] = useState<ProductoBack | null>(null);

    useEffect(() => {
        fetch("http://localhost:8085/api/v1/productos")
            .then((respuesta) => respuesta.json())
            .then((datos) => setProductos(datos))
            .catch(() => console.log("No se pudieron cargar los productos"));
    }, []);

    function elegirProducto(id: string) {
        const encontrado = productos.find((p) => String(p.id) === id);
        setSeleccionado(encontrado ?? null);
    }

    async function handleGuardar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (!seleccionado) return;

        const datos = new FormData(evento.currentTarget);

        const producto = {
            codigo: datos.get("codigo"),
            nombre: datos.get("nombre"),
            descripcion: datos.get("descripcion"),
            precio: Number(datos.get("precio")),
            oferta: Number(datos.get("oferta")),
            categoriaid: Number(datos.get("categoria")),
        };

        const respuesta = await fetch("http://localhost:8085/api/v1/productos/" + seleccionado.id, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(producto),
        });

        if (!respuesta.ok) {
            alert("No se pudo editar el producto");
            return;
        }

        const imagen = datos.get("imagen");

        if (imagen instanceof File && imagen.size > 0) {
            const formulario = new FormData();
            formulario.append("archivo", imagen);
            await fetch("http://localhost:8085/api/v1/productos/" + seleccionado.id + "/imagen", {
                method: "POST",
                body: formulario,
            });
        }

        alert("Se ha editado correctamente el producto");
        window.location.href = "/dashboard_productos";
    }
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
                                      <a className="nav-link nav-menu d-flex gap-2" href="/dashboard_productos">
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
                                      <a className="mx-4 text-center d-flex gap-2 btn btn-danger" href="/inicioSesion">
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
                                <form key={seleccionado ? seleccionado.id : "ninguno"} onSubmit={handleGuardar}>
                                    <div className="mb-3 col-6 col-md-4">
                                        <label htmlFor="producto" className="form-label">Producto<small className="text-danger">*</small></label>
                                        <select className="form-select" id="producto" value={seleccionado ? String(seleccionado.id) : ""} onChange={(evento) => elegirProducto(evento.target.value)} required>
                                            <option value="" disabled>Selecciona un producto</option>
                                            {productos.map((p) => (
                                                <option key={p.id} value={String(p.id)}>{p.nombre}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="codigo" className="form-label">Código<small className="text-danger">*</small></label>
                                        <input type="text" className="form-control" id="codigo" name="codigo" defaultValue={seleccionado?.codigo ?? ""} required/>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="nombre" className="form-label">Nombre del Producto<small className="text-danger">*</small></label>
                                        <input type="text" className="form-control" id="nombre" name="nombre" defaultValue={seleccionado?.nombre ?? ""} required/>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="descripcion" className="form-label">Descripción<small className="text-danger">*</small></label>
                                        <textarea className="form-control" id="descripcion" name="descripcion" rows={3} defaultValue={seleccionado?.descripcion ?? ""} required></textarea>
                                    </div>

                                    <div className="row">
                                        <div className="mb-3 col-6 col-md-4">
                                            <label htmlFor="precio" className="form-label">Precio<small className="text-danger">*</small></label>
                                            <input type="number" className="form-control" id="precio" name="precio" defaultValue={seleccionado?.precio ?? ""} required/>
                                        </div>

                                        <div className="mb-3 col-6 col-md-4">
                                            <label htmlFor="categoria" className="form-label">Categoría<small className="text-danger">*</small></label>
                                            <select className="form-select" id="categoria" name="categoria" defaultValue={seleccionado ? String(seleccionado.categoriaid) : ""} required>
                                                <option value="" disabled>Seleccione una categoría</option>
                                                <option value="4">Cervezas</option>
                                                <option value="1">Ron</option>
                                                <option value="5">Vodka</option>
                                                <option value="2">Bebidas</option>
                                                <option value="6">Vinos</option>
                                                <option value="7">Pisco</option>
                                                <option value="8">Licores</option>
                                                <option value="3">Whisky</option>
                                            </select>
                                        </div>
                                        <div className="mb-3 col-6 col-md-4">
                                            <label htmlFor="oferta" className="form-label">Oferta (%)</label>
                                            <input type="number" className="form-control" id="oferta" name="oferta" defaultValue={seleccionado?.oferta ?? 0}/>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label htmlFor="imagen" className="form-label">Imagen del Producto</label>
                                        <input type="file" className="form-control" id="imagen" name="imagen" accept="image/*"/>
                                    </div>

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
        )
      }